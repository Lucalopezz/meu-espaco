import type {
  CalendarSettings,
  Category,
  Routine,
  UnifiedWeekOverview,
  WeekDayKey,
} from '@meu-espaco/shared';
import { Copy, Dumbbell, Layers, Plus, Utensils } from 'lucide-react';
import { computeLocalStats, fmtDur } from '../../lib/time';
import type { ActiveColumn, OpenBlockModalOptions } from './CalendarGrid';

export interface CalendarColumnHeaderProps {
  col: ActiveColumn;
  settings: CalendarSettings;
  routines: Routine[];
  catMap: Map<string, Category>;
  todayKey: WeekDayKey;
  isHoverTpl: boolean;
  dayIntegration: UnifiedWeekOverview['days'][number] | null;
  minColWidth: number;
  singleColMobile: boolean;
  onSelectWeekRoutine: (dayKey: WeekDayKey, routineId: string) => void;
  onOpenBlockModal: (opts: OpenBlockModalOptions) => void;
  onDuplicateRoutine: (routineId: string) => void;
  onOpenUnifiedDay: (dayKey: WeekDayKey) => void;
}

/**
 * Cabeçalho de uma coluna da grade do calendário (seja dia da semana com pills
 * integrados de Treino/Dieta ou rotina em modo Comparar), exibindo a barra de
 * distribuição por categoria e horas ocupadas/livres.
 */
export function CalendarColumnHeader({
  col,
  settings,
  routines,
  catMap,
  todayKey,
  isHoverTpl,
  dayIntegration,
  minColWidth,
  singleColMobile,
  onSelectWeekRoutine,
  onOpenBlockModal,
  onDuplicateRoutine,
  onOpenUnifiedDay,
}: CalendarColumnHeaderProps) {
  const rt = col.routine;
  const stats = computeLocalStats(rt, settings);
  const isToday = col.weekDay?.key === todayKey;
  const segs = Object.entries(stats.byCategory).sort((a, b) => b[1] - a[1]);

  return (
    <div
      data-week-day={col.weekDay?.key}
      className={`js-week-drop-zone flex flex-1 flex-col gap-2 border-r border-[var(--border)] px-3 py-3 transition ${
        isToday ? 'bg-[var(--primary-soft)]/45' : ''
      } ${isHoverTpl ? 'ring-2 ring-inset ring-[var(--primary)] bg-[var(--primary-soft)]' : ''}`}
      style={{
        minWidth: singleColMobile ? 0 : minColWidth,
        borderTop: `4px solid ${rt.color || '#1a73e8'}`,
      }}
    >
      {col.weekDay ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[var(--text)]">{col.weekDay.label}</span>
              {isToday && (
                <span className="rounded-full bg-[var(--primary)] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
                  HOJE
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onOpenUnifiedDay(col.weekDay!.key)}
              title="Abrir visão unificada do dia (Rotina + Treino + Dieta)"
              className="no-print inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Resumo do dia</span>
            </button>
          </div>

          <select
            value={rt.id}
            onChange={(e) => onSelectWeekRoutine(col.weekDay!.key, e.target.value)}
            className="no-print min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-sm font-medium text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
          >
            {routines.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <div className="print-only text-[10px] font-semibold">{rt.name}</div>

          {dayIntegration && (
            <div className="no-print flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenUnifiedDay(col.weekDay!.key)}
                className={`inline-flex max-w-full items-center gap-1.5 truncate rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  dayIntegration.workoutSessionName
                    ? 'bg-[var(--success-soft)] text-[var(--success)]'
                    : 'bg-[var(--bg-hover)] text-[var(--text-muted)]'
                }`}
                title={dayIntegration.workoutSessionName || 'Sem treino vinculado'}
              >
                <Dumbbell className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{dayIntegration.workoutSessionName || 'Descanso'}</span>
              </button>
              {dayIntegration.dietTemplateName && (
                <button
                  type="button"
                  onClick={() => onOpenUnifiedDay(col.weekDay!.key)}
                  className="inline-flex max-w-full items-center gap-1.5 truncate rounded-lg bg-[var(--warn-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--warn)] cursor-pointer"
                  title={`${dayIntegration.dietTemplateName} (${dayIntegration.dietKcal} kcal)`}
                >
                  <Utensils className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{dayIntegration.dietKcal} kcal</span>
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-[var(--text)]" title={rt.name}>
              {rt.name}
            </h3>
            <p className="truncate text-xs text-[var(--text-secondary)]" title={rt.subtitle}>
              {rt.subtitle || '\u00A0'}
            </p>
          </div>
          <div className="no-print flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onOpenBlockModal({ routineId: rt.id, start: '08:00', end: '09:00' })}
              title="Adicionar bloco"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDuplicateRoutine(rt.id)}
              title="Duplicar rotina para comparar"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--border-light)]">
        {segs.map(([catId, mins]) => {
          const cat = catMap.get(catId) ?? { id: catId, name: catId, color: '#1a73e8' };
          const pct = stats.wakeMinutes > 0 ? Math.min(100, (mins / stats.wakeMinutes) * 100) : 0;
          return (
            <div
              key={catId}
              style={{ width: `${pct.toFixed(1)}%`, background: cat.color }}
              title={`${cat.name}: ${fmtDur(mins)}`}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] tabular-nums">
        <span>
          Ocupado: <strong className="text-[var(--text)]">{fmtDur(stats.totalMinutes)}</strong>
        </span>
        <span>
          Livre: <strong className="text-[var(--success)]">{fmtDur(stats.freeMinutes)}</strong>
        </span>
      </div>
    </div>
  );
}
