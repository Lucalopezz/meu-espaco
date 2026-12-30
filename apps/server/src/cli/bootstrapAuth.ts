import { AuthSetupInputSchema } from '@meu-espaco/shared';
import { loadConfig } from '../config.js';
import { initDatabase } from '../db/index.js';
import { AuthRepository } from '../repositories/authRepo.js';
import { AuthService } from '../services/authService.js';

interface BootstrapCliArgs {
  name: string;
  email: string;
  password: string;
  dbPath?: string;
  showOnboarding: boolean;
}

/**
 * Faz parse dos argumentos de linha de comando (`--name`, `--email`, `--password`,
 * `--db`, `--show-onboarding`) com fallback para variáveis de ambiente `AUTH_BOOTSTRAP_*`.
 */
function parseCliArgs(argv: string[]): BootstrapCliArgs {
  const values = new Map<string, string>();
  let showOnboarding = false;

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--show-onboarding') {
      showOnboarding = true;
      continue;
    }
    if (token === '--skip-onboarding') {
      showOnboarding = false;
      continue;
    }
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        values.set(key, next);
        i += 1;
      }
    }
  }

  return {
    name: values.get('name') ?? process.env.AUTH_BOOTSTRAP_NAME ?? '',
    email: values.get('email') ?? process.env.AUTH_BOOTSTRAP_EMAIL ?? '',
    password: values.get('password') ?? process.env.AUTH_BOOTSTRAP_PASSWORD ?? '',
    dbPath: values.get('db'),
    showOnboarding,
  };
}

/**
 * Executa o bootstrap/atualização da conta local proprietária no SQLite sem
 * versionar credenciais pessoais no repositório.
 */
function run(): void {
  const args = parseCliArgs(process.argv.slice(2));
  const parsed = AuthSetupInputSchema.safeParse({
    name: args.name,
    email: args.email,
    password: args.password,
  });

  if (!parsed.success) {
    console.error('Uso: node apps/server/dist/cli/bootstrapAuth.js --name "Seu Nome" --email "voce@meu-espaco.local" --password "sua-senha" [--show-onboarding] [--db /caminho/meu-espaco.db]');
    for (const issue of parsed.error.issues) {
      console.error(`- ${issue.path.join('.') || 'entrada'}: ${issue.message}`);
    }
    process.exit(1);
  }

  const config = loadConfig(args.dbPath ? { dbPath: args.dbPath } : {});
  const dbCtx = initDatabase(config);
  try {
    const repo = new AuthRepository(dbCtx.db);
    const service = new AuthService(repo, {
      secret: config.authSecret,
      accessTtlSeconds: config.authAccessTtlSeconds,
      refreshTtlSeconds: config.authRefreshTtlSeconds,
    });

    const user = service.bootstrapOwnerAccount({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      onboardingCompleted: !args.showOnboarding,
    });

    console.log(
      `Conta local configurada com sucesso: ${user.name} <${user.email}> (onboarding ${
        user.onboardingCompleted ? 'concluído' : 'pendente'
      }) em ${config.dbPath}`
    );
  } finally {
    dbCtx.db.close();
  }
}

run();
