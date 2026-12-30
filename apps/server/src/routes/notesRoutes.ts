import type { NotesController } from '../controllers/notesController.js';
import type { Router } from '../http/router.js';

/**
 * Registra as rotas REST de notas pessoais em Markdown da Biblioteca.
 */
export function registerNotesRoutes(router: Router, ctrl: NotesController): void {
  router.get('/api/notes', ctrl.list);
  router.get('/api/notes/:id', ctrl.getById);
  router.post('/api/notes', ctrl.create);
  router.patch('/api/notes/:id', ctrl.update);
  router.delete('/api/notes/:id', ctrl.remove);
}
