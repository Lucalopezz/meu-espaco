import {
  CHECKIN_POSE_LABELS,
  type CheckinPhotoPose,
  type UploadCheckinPhotoInput,
} from '@meu-espaco/shared';
import { Camera, ShieldCheck, Upload, X } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { profileApi } from '../../lib/api';
import { prepareCheckinImageForUpload, todayIsoDate } from '../../lib/imageUpload';
import { Modal } from '../ui/Modal';

interface PendingPhotoSlot {
  pose: CheckinPhotoPose;
  file: File;
  previewUrl: string;
}

export interface CheckinUploadModalProps {
  open: boolean;
  initialDate?: string | null;
  uploading: boolean;
  onClose: () => void;
  onUploadPhoto: (payload: UploadCheckinPhotoInput) => Promise<unknown>;
  onWeightCreated?: () => void;
}

const QUICK_POSES: CheckinPhotoPose[] = ['front', 'back', 'side', 'other'];

/**
 * Modal/bottom-sheet para registrar um novo check-in físico com 1 ou mais fotos
 * (ex.: Frente e Costas) vinculadas à data escolhida e peso opcional do dia.
 */
export function CheckinUploadModal({
  open,
  initialDate = null,
  uploading,
  onClose,
  onUploadPhoto,
  onWeightCreated,
}: CheckinUploadModalProps) {
  const [logDate, setLogDate] = useState(initialDate || todayIsoDate());
  const [weightInput, setWeightInput] = useState('');
  const [notes, setNotes] = useState('');
  const [slots, setSlots] = useState<PendingPhotoSlot[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setLogDate(initialDate || todayIsoDate());
      setWeightInput('');
      setNotes('');
      setLocalError(null);
      setSlots((prev) => {
        prev.forEach((s) => URL.revokeObjectURL(s.previewUrl));
        return [];
      });
    }
  }, [open, initialDate]);

  const handleSelectFile = (pose: CheckinPhotoPose, file: File | null) => {
    if (!file) return;
    setLocalError(null);
    const previewUrl =
      typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '';
    setSlots((prev) => {
      const existing = prev.find((s) => s.pose === pose);
      if (existing?.previewUrl) URL.revokeObjectURL(existing.previewUrl);
      return [...prev.filter((s) => s.pose !== pose), { pose, file, previewUrl }];
    });
  };

  const handleRemoveSlot = (pose: CheckinPhotoPose) => {
    setSlots((prev) => {
      const target = prev.find((s) => s.pose === pose);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((s) => s.pose !== pose);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(logDate)) {
      setLocalError('Selecione uma data válida para o check-in.');
      return;
    }
    if (slots.length === 0) {
      setLocalError('Selecione pelo menos uma foto (Frente, Costas, Lateral ou Outro).');
      return;
    }

    const parsedWeight = weightInput.trim()
      ? Number(weightInput.trim().replace(',', '.'))
      : null;
    if (parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight < 20 || parsedWeight > 350)) {
      setLocalError('Informe um peso válido entre 20 e 350 kg (ou deixe em branco).');
      return;
    }

    setSubmitting(true);
    try {
      if (parsedWeight !== null) {
        await profileApi.createWeight({
          logDate,
          weightKg: parsedWeight,
          fasting: true,
          notes: notes.trim() ? `Check-in: ${notes.trim()}` : 'Pesagem de check-in',
          syncCurrentWeight: true,
        });
        onWeightCreated?.();
      }

      for (const slot of slots) {
        const prepared = await prepareCheckinImageForUpload(slot.file);
        await onUploadPhoto({
          logDate,
          pose: slot.pose,
          mimeType: prepared.mimeType,
          imageBase64: prepared.imageBase64,
          notes: notes.trim(),
        });
      }

      onClose();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Falha ao salvar o check-in.');
    } finally {
      setSubmitting(false);
    }
  };

  const busy = uploading || submitting;

  return (
    <Modal
      open={open}
      onOpenChange={(v) => !v && !busy && onClose()}
      title="Novo check-in físico"
      subtitle="As fotos ficam vinculadas à data escolhida e são criptografadas com AES-256-GCM antes de tocar o disco."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {localError && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]"
          >
            {localError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkin-date"
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
            >
              Data do check-in
            </label>
            <input
              id="checkin-date"
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              disabled={busy}
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label
              htmlFor="checkin-weight"
              className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
            >
              Peso do dia em kg (opcional)
            </label>
            <input
              id="checkin-weight"
              type="text"
              inputMode="decimal"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="Ex.: 75,4 (se ainda não registrou)"
              disabled={busy}
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>

        {/* Slots de fotos por pose */}
        <div>
          <span className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
            Fotos do check-in (adicione Frente, Costas e/ou outras poses)
          </span>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {QUICK_POSES.map((pose) => {
              const slot = slots.find((s) => s.pose === pose);
              const inputId = `checkin-file-${pose}`;
              return (
                <div
                  key={pose}
                  className="relative flex flex-col overflow-hidden rounded-2xl border border-dashed border-[var(--border)] bg-[var(--bg)]"
                >
                  {slot ? (
                    <>
                      <div className="relative aspect-[3/4] w-full bg-[var(--bg-subtle)]">
                        {slot.previewUrl ? (
                          <img
                            src={slot.previewUrl}
                            alt={`Prévia ${CHECKIN_POSE_LABELS[pose]}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center p-2 text-center text-xs text-[var(--text-secondary)]">
                            {slot.file.name}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(pose)}
                          aria-label={`Remover foto ${CHECKIN_POSE_LABELS[pose]}`}
                          className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="px-2 py-1.5 text-center text-xs font-bold text-[var(--text)]">
                        {CHECKIN_POSE_LABELS[pose]}
                      </div>
                    </>
                  ) : (
                    <label
                      htmlFor={inputId}
                      className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 p-3 text-center transition hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                        <Camera className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-bold text-[var(--text)]">
                        {CHECKIN_POSE_LABELS[pose]}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        Toque para enviar
                      </span>
                      <input
                        id={inputId}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={busy}
                        onChange={(e) => handleSelectFile(pose, e.target.files?.[0] ?? null)}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="checkin-notes"
            className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
          >
            Observações (opcional)
          </label>
          <input
            id="checkin-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Semana 4 de cutting, jejum pela manhã"
            disabled={busy}
            className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          <span>
            Privacidade local: metadados EXIF/GPS são removidos no navegador e o servidor salva apenas
            arquivos <code>.enc</code> criptografados em AES-256-GCM.
          </span>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            {busy ? 'Criptografando e salvando...' : 'Salvar check-in'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
