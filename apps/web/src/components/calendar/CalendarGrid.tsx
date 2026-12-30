import {
  WEEK_DAYS,
  type CalendarState,
  type Routine,
  type RoutineBlock,
  type UnifiedWeekOverview,
  type WeekDayKey,
} from '@meu-espaco/shared';
import { useEffect, useRef, useState } from 'react';
import { useCalendarGridPointer } from '../../hooks/useCalendarGridPointer';
import { fmtDur, fmtTime, getTodayKey, layoutBlocks, parseMin } from '../../lib/time';
import { CalendarBlockCard } from './CalendarBlockCard';
import { CalendarColumnHeader } from './CalendarColumnHeader';
import { CalendarMobileBar } from './CalendarMobileBar';

export type CalendarSubView = 'compare' | 'week' | 'summary';

export interface ActiveColumn {
  colKey: string;
  weekDay: (typeof WEEK_DAYS)[number] | null;
  routine: Routine;
}

export interface OpenBlockModalOptions {
  routineId: string;
  block?: RoutineBlock | null;
  start?: string;
  end?: string;
}

export interface MoveOrResizeBlockOptions {
  sourceRoutineId: string;
  targetRoutineId: string;
  block: RoutineBlock;
  newStart: string;
  newEnd: string;
  isCopy: boolean;
}

export interface CalendarGridProps {
  state: CalendarState;
  subView: 'compare' | 'week';
  isDark: boolean;
  weekIntegration: UnifiedWeekOverview | null;
  dragOverDayKey: WeekDayKey | null;
  dragRoutinePreview: Routine | null;
  onSelectWeekRoutine: (dayKey: WeekDayKey, routineId: string) => void;
  onStartTemplateDrag: (e: React.PointerEvent, routine: Routine, clickAppliesToday: boolean) => void;
  onOpenBlockModal: (opts: OpenBlockModalOptions) => void;
  onMoveOrResizeBlock: (opts: MoveOrResizeBlockOptions) => void;
  onDuplicateRoutine: (routineId: string) => void;
  onOpenUnifiedDay: (dayKey: WeekDayKey) => void;
}

/**
 * Grade horária interativa do Calendário (modos Comparar e Semana), compondo
 * `CalendarMobileBar`, `CalendarColumnHeader`, `CalendarBlockCard` e o hook
 * `useCalendarGridPointer` para manter o arquivo conciso.
 */
export function CalendarGrid({
  state,
  subView,
  isDark,
  weekIntegration,
  dragOverDayKey,
  dragRoutinePreview,
  onSelectWeekRoutine,
  onStartTemplateDrag,
  onOpenBlockModal,
  onMoveOrResizeBlock,
  onDuplicateRoutine,
  onOpenUnifiedDay,
}: CalendarGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasScrolledRef = useRef(false);
  const todayKey = getTodayKey();

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [mobileMultiCol, setMobileMultiCol] = useState(false);
  const [mobileDayKey, setMobileDayKey] = useState<WeekDayKey>(todayKey);
  const [mobileRoutineId, setMobileRoutineId] = useState<string>('');
  const [nowMin, setNowMin] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setNowMin(d.getHours() * 60 + d.getMinutes());
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  const startH = state.settings.startHour ?? 5;
  const endH = state.settings.endHour ?? 23;
  const totalHours = Math.max(1, endH - startH);
  const hourH = state.settings.hourHeight || 62;
  const step = state.settings.snapMinutes || 10;
  const wakeMin = parseMin(state.settings.wakeTime || '05:40');
  const sleepMin = parseMin(state.settings.sleepTime || '22:00');
  const todayMeta = WEEK_DAYS.find((d) => d.key === todayKey);
  const catMap = new Map(state.categories.map((c) => [c.id, c]));
  const routineMap = new Map(state.routines.map((r) => [r.id, r]));
  const integrationMap = new Map((weekIntegration?.days ?? []).map((d) => [d.dayKey, d]));

  const visibleRoutines = state.routines.filter((r) => r.visible);
  const compareList = visibleRoutines.length ? visibleRoutines : state.routines.slice(0, 1);

  useEffect(() => {
    if (!compareList.some((r) => r.id === mobileRoutineId) && compareList[0]) {
      setMobileRoutineId(compareList[0].id);
    }
  }, [compareList, mobileRoutineId]);

  useEffect(() => {
    if (hasScrolledRef.current || !scrollRef.current) return;
    hasScrolledRef.current = true;
    const wakePx = Math.max(0, ((wakeMin - 30 - startH * 60) / 60) * hourH);
    scrollRef.current.scrollTop = wakePx;
  }, [wakeMin, startH, hourH]);

  const { dragGhost, handleBlockPointerDown, handleEmptyColClick } = useCalendarGridPointer({
    startH,
    endH,
    hourH,
    step,
    onOpenBlockModal,
    onMoveOrResizeBlock,
  });

  const allCols: ActiveColumn[] =
    subView === 'week'
      ? WEEK_DAYS.flatMap((d) => {
          const rtId = state.weekPlan?.[d.key] || state.routines[0]?.id;
          const rt = routineMap.get(rtId) || state.routines[0];
          return rt ? [{ colKey: `week_${d.key}`, weekDay: d, routine: rt }] : [];
        })
      : compareList.map((rt) => ({ colKey: rt.id, weekDay: null, routine: rt }));

  const singleColMobile = isMobile && !mobileMultiCol;
  const cols: ActiveColumn[] = singleColMobile
    ? subView === 'week'
      ? allCols.filter((c) => c.weekDay?.key === mobileDayKey).slice(0, 1)
      : allCols.filter((c) => c.routine.id === mobileRoutineId).slice(0, 1)
    : allCols;

  const hours = Array.from({ length: totalHours }, (_, i) => startH + i);
  const minColWidth = singleColMobile ? 0 : subView === 'week' ? 205 : 260;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {isMobile && (
        <CalendarMobileBar
          subView={subView}
          todayKey={todayKey}
          mobileMultiCol={mobileMultiCol}
          mobileDayKey={mobileDayKey}
          mobileRoutineId={mobileRoutineId}
          compareList={compareList}
          onSelectDay={(dayKey) => {
            setMobileMultiCol(false);
            setMobileDayKey(dayKey);
          }}
          onSelectRoutine={(routineId) => {
            setMobileMultiCol(false);
            setMobileRoutineId(routineId);
          }}
          onToggleMultiCol={() => setMobileMultiCol((v) => !v)}
        />
      )}

      {subView === 'week' && !isMobile && (
        <div className="no-print flex flex-wrap items-center gap-2.5 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Templates (arraste para um dia ou clique para aplicar em {todayMeta?.label || 'Hoje'}):
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {state.routines.map((rt) => (
              <button
                key={rt.id}
                type="button"
                onPointerDown={(e) => onStartTemplateDrag(e, rt, true)}
                title={`Arraste para qualquer dia ou clique para aplicar em ${todayMeta?.label || 'Hoje'}`}
                className="inline-flex min-h-[34px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-semibold text-[var(--text)] shadow-2xs transition hover:border-[var(--primary)] hover:bg-[var(--bg-hover)] cursor-grab active:cursor-grabbing"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: rt.color || '#1a73e8' }}
                />
                <span>{rt.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={scrollRef} className="print-cal-scroll flex-1 overflow-auto bg-[var(--bg-elevated)]">
        <div
          className="sticky top-0 z-20 flex border-b border-[var(--border)] bg-[var(--bg-subtle)]"
          style={
            singleColMobile
              ? undefined
              : { minWidth: `calc(var(--gutter-w) + ${cols.length * minColWidth}px)` }
          }
        >
          <div
            className="flex shrink-0 items-end justify-center border-r border-[var(--border)] pb-2.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]"
            style={{ width: 'var(--gutter-w)' }}
          >
            Hora
          </div>

          {cols.map((col) => (
            <CalendarColumnHeader
              key={col.colKey}
              col={col}
              settings={state.settings}
              routines={state.routines}
              catMap={catMap}
              todayKey={todayKey}
              isHoverTpl={Boolean(col.weekDay && dragOverDayKey === col.weekDay.key)}
              dayIntegration={col.weekDay ? (integrationMap.get(col.weekDay.key) ?? null) : null}
              minColWidth={minColWidth}
              singleColMobile={singleColMobile}
              onSelectWeekRoutine={onSelectWeekRoutine}
              onOpenBlockModal={onOpenBlockModal}
              onDuplicateRoutine={onDuplicateRoutine}
              onOpenUnifiedDay={onOpenUnifiedDay}
            />
          ))}
        </div>

        <div
          className="relative flex"
          style={
            singleColMobile
              ? undefined
              : { minWidth: `calc(var(--gutter-w) + ${cols.length * minColWidth}px)` }
          }
        >
          <div
            className="shrink-0 border-r border-[var(--border)] bg-[var(--bg-subtle)]/50"
            style={{ width: 'var(--gutter-w)', height: `calc(${totalHours} * var(--hour-h))` }}
          >
            {hours.map((h) => (
              <div key={h} className="cal-time-label">
                <span>{String(h).padStart(2, '0')}:00</span>
              </div>
            ))}
          </div>

          {cols.map((col) => {
            const rt = col.routine;
            const laidOut = layoutBlocks(rt.blocks);
            const isHoverTpl = Boolean(col.weekDay && dragOverDayKey === col.weekDay.key);

            return (
              <div
                key={col.colKey}
                data-routine-id={rt.id}
                data-col-key={col.colKey}
                data-week-day={col.weekDay?.key}
                onClick={(e) => handleEmptyColClick(e, rt.id)}
                className={`js-routine-col js-week-drop-zone relative flex-1 border-r border-[var(--border)] ${
                  isHoverTpl ? 'bg-[var(--primary-soft)]/50' : ''
                }`}
                style={{
                  minWidth: singleColMobile ? 0 : minColWidth,
                  height: `calc(${totalHours} * var(--hour-h))`,
                }}
              >
                {hours.map((h) => (
                  <div key={h} className="cal-hour-slot" />
                ))}

                {wakeMin >= startH * 60 && wakeMin <= endH * 60 && (
                  <div
                    className="pointer-events-none absolute inset-x-0 z-[2] border-t border-dashed border-[var(--text-muted)]/50"
                    style={{ top: `calc(${(wakeMin - startH * 60) / 60} * var(--hour-h))` }}
                  >
                    <span className="ml-1.5 rounded bg-[var(--bg-elevated)]/90 px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                      Acordar {fmtTime(wakeMin)}
                    </span>
                  </div>
                )}

                {sleepMin >= startH * 60 && sleepMin <= endH * 60 && (
                  <div
                    className="pointer-events-none absolute inset-x-0 z-[2] border-t border-dashed border-[var(--text-muted)]/50"
                    style={{ top: `calc(${(sleepMin - startH * 60) / 60} * var(--hour-h))` }}
                  >
                    <span className="ml-1.5 rounded bg-[var(--bg-elevated)]/90 px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                      Dormir {fmtTime(sleepMin)}
                    </span>
                  </div>
                )}

                {nowMin >= startH * 60 && nowMin <= endH * 60 && (
                  <div
                    className="cal-now-line pointer-events-none absolute inset-x-0 z-20 flex items-center"
                    style={{ top: `calc(${(nowMin - startH * 60) / 60} * var(--hour-h))` }}
                  >
                    <span className="-ml-1.5 h-2.5 w-2.5 rounded-full bg-[var(--danger)]" />
                    <div className="h-[2px] flex-1 bg-[var(--danger)]" />
                  </div>
                )}

                {laidOut.map((item) => (
                  <CalendarBlockCard
                    key={item.block.id}
                    item={item}
                    category={
                      catMap.get(item.block.categoryId) ?? {
                        id: item.block.categoryId,
                        name: 'Pessoal',
                        color: '#1a73e8',
                      }
                    }
                    startH={startH}
                    endH={endH}
                    hourH={hourH}
                    isDark={isDark}
                    isDragging={dragGhost?.draggingBlockId === item.block.id}
                    onPointerDown={(e, blk, edge) => handleBlockPointerDown(e, col, blk, edge)}
                  />
                ))}

                {dragGhost && dragGhost.colKey === col.colKey && (
                  <div
                    className="cal-drag-ghost"
                    style={{
                      top: `calc(${(dragGhost.startMin - startH * 60) / 60} * var(--hour-h) + 1px)`,
                      height: `max(24px, calc(${(dragGhost.endMin - dragGhost.startMin) / 60} * var(--hour-h) - 2px))`,
                    }}
                  >
                    <span className="truncate text-xs font-bold">
                      {dragGhost.isCopy ? '+ Copiar: ' : ''}
                      {dragGhost.title}
                    </span>
                    <span className="text-[11px] tabular-nums">
                      {fmtTime(dragGhost.startMin)} – {fmtTime(dragGhost.endMin)} (
                      {fmtDur(dragGhost.endMin - dragGhost.startMin)})
                    </span>
                  </div>
                )}

                {isHoverTpl && dragRoutinePreview && col.weekDay && (
                  <div className="pointer-events-none sticky top-16 z-30 mx-2 rounded-xl border-2 border-[var(--primary)] bg-[var(--bg-elevated)]/95 p-3 text-center text-sm font-semibold text-[var(--primary)] shadow-lg">
                    Soltar para aplicar "{dragRoutinePreview.name}" em {col.weekDay.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
