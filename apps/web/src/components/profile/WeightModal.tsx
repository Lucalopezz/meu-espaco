import { Camera } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { WeightTrackerPanel } from './WeightTrackerPanel';

export interface WeightModalProps {
  open: boolean;
  onClose: () => void;
  onWeightSynced?: (latestWeightKg: number) => void;
  onOpenCheckins?: () => void;
}

/**
 * Modal dedicado ao monitoramento diário de peso (gráfico de tendência,
 * registro rápido em jejum/observações e importação em lote).
 */
export function WeightModal({
  open,
  onClose,
  onWeightSynced,
  onOpenCheckins,
}: WeightModalProps) {
  return (
    <Modal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Monitoramento de peso"
      subtitle="Acompanhe sua tendência real pela média de 7 dias e registre pesagens ou observações do dia anterior."
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {onOpenCheckins && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs">
            <span className="text-[var(--text-secondary)]">
              Quer registrar fotos de frente/costas vinculadas à data do seu peso?
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCheckins();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 py-1.5 font-semibold text-white hover:bg-[var(--primary-hover)] cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" />
              Abrir Evolução & Check-ins
            </button>
          </div>
        )}
        <WeightTrackerPanel onWeightSynced={onWeightSynced} />
      </div>
    </Modal>
  );
}
