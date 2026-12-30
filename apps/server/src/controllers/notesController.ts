import { CreateUserNoteInputSchema, UpdateUserNoteInputSchema } from '@meu-espaco/shared';
import type { RouteContext } from '../http/router.js';
import { parseBody, sendJson } from '../http/utils.js';
import type { NotesService } from '../services/notesService.js';

export type NotesWriteHook = (source: string) => void;

export class NotesController {
  constructor(
    private readonly service: NotesService,
    private readonly onWrite: NotesWriteHook
  ) {}

  list = (ctx: RouteContext): void => {
    sendJson(ctx.res, 200, this.service.listNotes());
  };

  getById = (ctx: RouteContext): void => {
    sendJson(ctx.res, 200, this.service.getNote(ctx.params.id));
  };

  create = async (ctx: RouteContext): Promise<void> => {
    const body = await parseBody(ctx.req, CreateUserNoteInputSchema);
    const created = this.service.createNote(body);
    this.onWrite(ctx.url.searchParams.get('source') || 'api');
    sendJson(ctx.res, 201, created);
  };

  update = async (ctx: RouteContext): Promise<void> => {
    const body = await parseBody(ctx.req, UpdateUserNoteInputSchema);
    const updated = this.service.updateNote(ctx.params.id, body);
    this.onWrite(ctx.url.searchParams.get('source') || 'api');
    sendJson(ctx.res, 200, updated);
  };

  remove = (ctx: RouteContext): void => {
    const result = this.service.deleteNote(ctx.params.id);
    this.onWrite(ctx.url.searchParams.get('source') || 'api');
    sendJson(ctx.res, 200, result);
  };
}
