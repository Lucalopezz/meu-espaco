import { ListOrdered } from 'lucide-react';
import type { PreviewSessionExercise } from '../../lib/workoutLayers';

export interface VolumeLayerSessionPreviewProps {
  sessionName: string;
  exercises: PreviewSessionExercise[];
}

/**
 * Prévia ao vivo da ordem final e do volume em séries válidas de uma sessão
 * dentro do modal de camadas de volume.
 */
export function VolumeLayerSessionPreview({
  sessionName,
  exercises,
}: VolumeLayerSessionPreviewProps) {
  if (exercises.length === 0) return null;

  const totalEffective =
    Math.round(exercises.reduce((sum, ex) => sum + ex.effectiveSets, 0) * 100) / 100;

  return (
    <div className="space-y-1.5 border-t border-[var(--border-light)] pt-2.5">
      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
        <ListOrdered className="h-3.5 w-3.5 text-[var(--primary)]" />
        <span>
          Prévia da ordem final em {sessionName} ({totalEffective} séries válidas)
        </span>
      </div>
      <ol className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {exercises.map((ex, i) => (
          <li
            key={`${ex.key}-${i}`}
            className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
              ex.fromCurrentLayer
                ? 'border border-[var(--primary)]/40 bg-[var(--primary-soft)]/60'
                : ex.setsDeltaInCurrentLayer !== 0
                  ? 'border border-[var(--success)]/40 bg-[var(--success-soft)]/50'
                  : 'bg-[var(--bg-elevated)]'
            }`}
          >
            <span className="min-w-0 truncate font-medium text-[var(--text)]">
              <span className="mr-1 font-mono text-[11px] text-[var(--text-muted)]">{i + 1}.</span>
              {ex.name}
            </span>
            <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
              {ex.effectiveSets}s ({ex.repRange})
              {ex.fromCurrentLayer && <span className="ml-1 text-[var(--primary)]">novo</span>}
              {!ex.fromCurrentLayer && ex.setsDeltaInCurrentLayer !== 0 && (
                <span className="ml-1 text-[var(--success)]">
                  {ex.setsDeltaInCurrentLayer > 0
                    ? `+${ex.setsDeltaInCurrentLayer}s`
                    : `${ex.setsDeltaInCurrentLayer}s`}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
