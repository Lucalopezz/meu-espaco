import { UpdateCheckinPhotoInputSchema, UploadCheckinPhotoInputSchema } from '@meu-espaco/shared';
import type { RouteContext } from '../http/router.js';
import { parseBody, sendBinary, sendJson } from '../http/utils.js';
import type { CheckinsService } from '../services/checkinsService.js';

const MAX_UPLOAD_JSON_BYTES = 16 * 1024 * 1024; // 16 MB JSON para imagens até 10 MB em base64

export type CheckinsWriteHook = (source: string) => void;

export class CheckinsController {
  constructor(
    private readonly service: CheckinsService,
    private readonly onWrite: CheckinsWriteHook
  ) {}

  list = (ctx: RouteContext): void => {
    sendJson(ctx.res, 200, this.service.listCheckins());
  };

  upload = async (ctx: RouteContext): Promise<void> => {
    const body = await parseBody(ctx.req, UploadCheckinPhotoInputSchema, MAX_UPLOAD_JSON_BYTES);
    const created = this.service.uploadPhoto(body);
    this.onWrite(ctx.url.searchParams.get('source') || 'api');
    sendJson(ctx.res, 201, created);
  };

  getPhotoBinary = (ctx: RouteContext): void => {
    const result = this.service.getDecryptedPhoto(ctx.params.id);
    sendBinary(ctx.res, 200, result.buffer, result.mimeType, {
      'Content-Disposition': `inline; filename="${result.photo.logDate}-${result.photo.pose}"`,
    });
  };

  update = async (ctx: RouteContext): Promise<void> => {
    const body = await parseBody(ctx.req, UpdateCheckinPhotoInputSchema);
    const updated = this.service.updatePhoto(ctx.params.id, body);
    this.onWrite(ctx.url.searchParams.get('source') || 'api');
    sendJson(ctx.res, 200, updated);
  };

  remove = (ctx: RouteContext): void => {
    const result = this.service.deletePhoto(ctx.params.id);
    this.onWrite(ctx.url.searchParams.get('source') || 'api');
    sendJson(ctx.res, 200, result);
  };
}
