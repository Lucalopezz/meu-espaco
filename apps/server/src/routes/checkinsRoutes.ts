import type { CheckinsController } from '../controllers/checkinsController.js';
import type { Router } from '../http/router.js';

/**
 * Registra as rotas autenticadas de check-ins físicos e fotos criptografadas localmente.
 */
export function registerCheckinsRoutes(router: Router, ctrl: CheckinsController): void {
  router.get('/api/profile/checkins', ctrl.list);
  router.post('/api/profile/checkins/photos', ctrl.upload);
  router.get('/api/profile/checkins/photos/:id', ctrl.getPhotoBinary);
  router.patch('/api/profile/checkins/photos/:id', ctrl.update);
  router.delete('/api/profile/checkins/photos/:id', ctrl.remove);
}
