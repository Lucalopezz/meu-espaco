import { WEEK_DAYS, type Routine, type WeekDayKey } from '@meu-espaco/shared';
import { Columns2 } from 'lucide-react';

export interface CalendarMobileBarProps {
  subView: 'compare' | 'week';
  todayKey: WeekDayKey;
  mobileMultiCol: boolean;
  mobileDayKey: WeekDayKey;
  mobileRoutineId: string;
  compareList: Routine[];
  onSelectDay: (dayKey: WeekDayKey) => void;
  onSelectRoutine: (routineId: string) => void;
  onToggleMultiCol: () => void;
}

/**
 * Seletor horizontal de foco para telas pequenas (alterna entre dia da semana ou
 * rotina individual e o modo de comparação lado a lado).
 */
export function CalendarMobileBar({
  subView,
  todayKey,
  mobileMultiCol,
  mobileDayKey,
  mobileRoutineId,
  compareList,
  onSelectDay,
  onSelectRoutine,
  onToggleMultiCol,
}: CalendarMobileBarProps) {
  return (
    <div className="no-print flex items-center gap-2 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2.5">
      <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto">
        {subView === 'week'
          ? WEEK_DAYS.map((d) => {
              const selected = !mobileMultiCol && mobileDayKey === d.key;
              const isToday = d.key === todayKey;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => onSelectDay(d.key)}
                  className={`relative flex h-10 min-w-[52px] flex-col items-center justify-center rounded-xl border px-2 text-xs font-semibold transition cursor-pointer ${
                    selected
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-xs'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)]'
                  }`}
                >
                  <span>{d.short}</span>
                  {isToday && (
                    <span
                      className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                        selected ? 'bg-white' : 'bg-[var(--primary)]'
                      }`}
                    />
                  )}
                </button>
              );
            })
          : compareList.map((rt) => {
              const selected = !mobileMultiCol && mobileRoutineId === rt.id;
              return (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => onSelectRoutine(rt.id)}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition cursor-pointer ${
                    selected
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-xs'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: selected ? '#fff' : rt.color || '#1a73e8' }}
                  />
                  <span>{rt.name}</span>
                </button>
              );
            })}
      </div>

      <button
        type="button"
        onClick={onToggleMultiCol}
        title="Alternar entre 1 coluna e comparação lado a lado"
        className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
          mobileMultiCol
            ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]'
        }`}
      >
        <Columns2 className="h-4 w-4" />
        <span>{mobileMultiCol ? '1 dia' : 'Comparar'}</span>
      </button>
    </div>
  );
}
