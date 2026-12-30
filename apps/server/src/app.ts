import http from 'node:http';
import type { AppConfig } from './config.js';
import { AiController } from './controllers/aiController.js';
import { AuthController } from './controllers/authController.js';
import { CalendarController } from './controllers/calendarController.js';
import { CheckinsController } from './controllers/checkinsController.js';
import { DietController } from './controllers/dietController.js';
import { IntegrationController } from './controllers/integrationController.js';
import { NotesController } from './controllers/notesController.js';
import { ProfileController } from './controllers/profileController.js';
import { WorkoutsController } from './controllers/workoutsController.js';
import { initDatabase, type DatabaseContext } from './db/index.js';
import { HttpError } from './http/errors.js';
import { Router } from './http/router.js';
import { SseHub } from './http/sse.js';
import { sendJson, sendNoContent, serveStaticSpa } from './http/utils.js';
import { AuthRepository } from './repositories/authRepo.js';
import { CalendarRepository } from './repositories/calendar/index.js';
import { CheckinsRepository } from './repositories/checkinsRepo.js';
import { DietRepository } from './repositories/diet/index.js';
import { IntegrationRepository } from './repositories/integrationRepo.js';
import { NotesRepository } from './repositories/notesRepo.js';
import { ProfileRepository } from './repositories/profileRepo.js';
import { WorkoutsRepository } from './repositories/workouts/index.js';
import { registerAiRoutes } from './routes/aiRoutes.js';
import { registerAuthRoutes } from './routes/authRoutes.js';
import { registerCalendarRoutes } from './routes/calendarRoutes.js';
import { registerCheckinsRoutes } from './routes/checkinsRoutes.js';
import { registerDietRoutes } from './routes/dietRoutes.js';
import { registerIntegrationRoutes } from './routes/integrationRoutes.js';
import { registerNotesRoutes } from './routes/notesRoutes.js';
import { registerProfileRoutes } from './routes/profileRoutes.js';
import { registerWorkoutsRoutes } from './routes/workoutsRoutes.js';
import { AiService } from './services/aiService.js';
import { AuthService } from './services/authService.js';
import { CalendarService } from './services/calendarService.js';
import { CheckinsService } from './services/checkinsService.js';
import { DietService } from './services/dietService.js';
import { IntegrationService } from './services/integrationService.js';
import { NotesService } from './services/notesService.js';
import { ProfileService } from './services/profileService.js';
import { WorkoutsService } from './services/workoutsService.js';
import { isPublicApiRoute } from './utils/authPolicy.js';
import { resolveAppVersionInfo } from './utils/version.js';

export interface AppInstance {
  server: http.Server;
  dbCtx: DatabaseContext;
  sse: SseHub;
  close: () => Promise<void>;
}

export function createApp(config: AppConfig): AppInstance {
  const dbCtx = initDatabase(config);
  const sse = new SseHub();

  const onWrite = (
    module: 'calendar' | 'workouts' | 'diet' | 'integration' | 'notes' | 'checkins',
    source: string
  ): void => {
    dbCtx.backup.maybeBackup();
    sse.broadcast('state-updated', {
      module,
      source,
      updatedAt: new Date().toISOString(),
    });
  };

  // Wire repositories -> services -> controllers
  const authRepo = new AuthRepository(dbCtx.db);
  const calendarRepo = new CalendarRepository(dbCtx.db);
  const workoutsRepo = new WorkoutsRepository(dbCtx.db);
  const dietRepo = new DietRepository(dbCtx.db);
  const integrationRepo = new IntegrationRepository(dbCtx.db);
  const notesRepo = new NotesRepository(dbCtx.db);
  const profileRepo = new ProfileRepository(dbCtx.db);
  const checkinsRepo = new CheckinsRepository(dbCtx.db);

  const authService = new AuthService(authRepo, {
    secret: config.authSecret,
    accessTtlSeconds: config.authAccessTtlSeconds,
    refreshTtlSeconds: config.authRefreshTtlSeconds,
  });
  const calendarService = new CalendarService(calendarRepo);
  const workoutsService = new WorkoutsService(workoutsRepo);
  const dietService = new DietService(dietRepo);
  const notesService = new NotesService(notesRepo);
  const profileService = new ProfileService(profileRepo, dietRepo.meta);
  const checkinsService = new CheckinsService(checkinsRepo, profileRepo, {
    mediaDir: config.mediaDir,
    mediaEncryptionKey: config.mediaEncryptionKey,
    backupIncludeMedia: config.backupIncludeMedia,
  });
  const integrationService = new IntegrationService(
    integrationRepo,
    calendarService,
    workoutsService,
    dietService
  );
  const aiService = new AiService(
    calendarService,
    workoutsService,
    dietService,
    integrationService,
    profileService
  );

  const authCtrl = new AuthController(authService);
  const calendarCtrl = new CalendarController(calendarService, onWrite);
  const workoutsCtrl = new WorkoutsController(workoutsService, onWrite);
  const dietCtrl = new DietController(dietService, onWrite);
  const integrationCtrl = new IntegrationController(integrationService, onWrite);
  const notesCtrl = new NotesController(notesService, (source) => onWrite('notes', source));
  const profileCtrl = new ProfileController(profileService, onWrite);
  const checkinsCtrl = new CheckinsController(checkinsService, (source) =>
    onWrite('checkins', source)
  );
  const aiCtrl = new AiController(aiService, config.aiReadToken);

  const router = new Router();

  router.get('/api/health', async ({ res }) => {
    const versionInfo = await resolveAppVersionInfo({
      workspaceRoot: config.workspaceRoot,
      envVersion: config.appVersion,
      githubRepo: config.githubRepo,
    });
    sendJson(res, 200, {
      ok: true,
      service: 'meu-espaco',
      version: versionInfo.version,
      localVersion: versionInfo.localVersion,
      githubRelease: versionInfo.githubRelease,
      releaseUrl: versionInfo.releaseUrl,
      port: config.port,
      time: new Date().toISOString(),
    });
  });

  router.get('/api/events', ({ req, res }) => {
    sse.attach(req, res);
  });

  registerAuthRoutes(router, authCtrl);
  registerCalendarRoutes(router, calendarCtrl);
  registerWorkoutsRoutes(router, workoutsCtrl);
  registerDietRoutes(router, dietCtrl);
  registerIntegrationRoutes(router, integrationCtrl);
  registerNotesRoutes(router, notesCtrl);
  registerProfileRoutes(router, profileCtrl);
  registerCheckinsRoutes(router, checkinsCtrl);
  registerAiRoutes(router, aiCtrl);

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

      if (req.method === 'OPTIONS') {
        sendNoContent(res);
        return;
      }

      if (url.pathname.startsWith('/api/')) {
        if (!isPublicApiRoute(req.method || 'GET', url.pathname)) {
          authCtrl.requireAuthenticated(req);
        }
        const matched = await router.dispatch(req, res, url);
        if (!matched) {
          sendJson(res, 404, { error: `Endpoint não encontrado: ${req.method} ${url.pathname}` });
        }
        return;
      }

      serveStaticSpa(res, config.webDistDir, url.pathname);
    } catch (err) {
      if (!res.headersSent) {
        if (err instanceof HttpError) {
          sendJson(res, err.status, { error: err.message, ...(err.details ? { details: err.details } : {}) });
        } else {
          console.error('[server error]', err);
          const message = err instanceof Error ? err.message : 'Erro interno no servidor.';
          sendJson(res, 500, { error: message });
        }
      }
    }
  });

  const close = async (): Promise<void> => {
    sse.closeAll();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    dbCtx.db.close();
  };

  return { server, dbCtx, sse, close };
}
