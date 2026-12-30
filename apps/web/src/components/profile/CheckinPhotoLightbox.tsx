import { CHECKIN_POSE_LABELS, type BodyCheckinDay, type CheckinPhoto } from '@meu-espaco/shared';
import { Calendar, Scale, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatBytesCompact, formatCheckinDateBr } from '../../lib/imageUpload';
import { Modal } from '../ui/Modal';

export interface CheckinPhotoLightboxProps {
  photo: CheckinPhoto | null;
  day: BodyCheckinDay | null;
  deleting: boolean;
  onClose: () => void;
  onDelete: (photoId: string) => Promise<void>;
}

/**
 * Modal de visualização ampliada de uma foto de check-in criptografada,
 * exibindo data, pose, peso vinculado ao dia, observações e opção segura de exclusão.
 */
export function CheckinPhotoLightbox({
  photo,
  day,
  deleting,
  onClose,
  onDelete,
}: CheckinPhotoLightboxProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!photo || !day) return null;

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await onDelete(photo.id);
    setConfirmDelete(false);
    onClose();
  };

  return (
    <Modal
      open={Boolean(photo)}
      onOpenChange={(open) => {
        if (!open) {
          setConfirmDelete(false);
          onClose();
        }
      }}
      title={`${CHECKIN_POSE_LABELS[photo.pose]} · ${formatCheckinDateBr(photo.logDate)}`}
      subtitle={
        day.weightKg !== null
          ? `Peso no dia: ${day.weightKg.toFixed(1).replace('.', ',')} kg${
              day.movingAvg7dKg !== null
                ? ` · Média 7 dias: ${day.movingAvg7dKg.toFixed(1).replace('.', ',')} kg`
                : ''
            }`
          : 'Sem peso registrado exatamente nesta data'
      }
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-2">
          <img
            src={photo.url}
            alt={`Check-in ${CHECKIN_POSE_LABELS[photo.pose]} em ${formatCheckinDateBr(photo.logDate)}`}
            className="max-h-[68vh] w-auto rounded-xl object-contain"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text)]">
              <Calendar className="h-3.5 w-3.5 text-[var(--primary)]" />
              {formatCheckinDateBr(photo.logDate)}
            </span>
            {day.weightKg !== null && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text)]">
                <Scale className="h-3.5 w-3.5 text-emerald-500" />
                {day.weightKg.toFixed(1).replace('.', ',')} kg
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              AES-256-GCM · {formatBytesCompact(photo.sizeBytes)}
            </span>
          </div>

          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleDelete()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--danger)]/35 bg-[var(--danger-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--danger)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {confirmDelete ? 'Confirmar exclusão' : 'Excluir foto'}
          </button>
        </div>

        {photo.notes && (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text-secondary)]">
            {photo.notes}
          </p>
        )}
      </div>
    </Modal>
  );
}
