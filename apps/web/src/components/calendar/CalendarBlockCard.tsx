import type { Category, RoutineBlock } from '@meu-espaco/shared';
import { fmtDur, hexToRgba, type PositionedBlock } from '../../lib/time';

export interface CalendarBlockCardProps {
  item: PositionedBlock;
  category: Category;
  startH: number;
  endH: number;
  hourH: number;
  isDark: boolean;
  isDragging: boolean;
  onPointerDown: (e: React.PointerEvent, block: RoutineBlock, resizeEdge: 'top' | 'bottom' | null) => void;
}

/**
 * Bloco de atividade posicionado na linha do tempo do calendário, com alças de
 * redimensionamento superior/inferior e metadados responsivos à altura do card.
 */
export function CalendarBlockCard({
  item,
  category,
  startH,
  endH,
  hourH,
  isDark,
  isDragging,
  onPointerDown,
}: CalendarBlockCardProps) {
  const blk = item.block;
  const clampedStart = Math.max(item.start, startH * 60);
  const clampedEnd = Math.min(item.end, endH * 60);
  if (clampedEnd <= clampedStart) return null;

  const startHrs = (clampedStart - startH * 60) / 60;
  const durHrs = (clampedEnd - clampedStart) / 60;
  const heightPx = Math.max(22, durHrs * hourH - 2);
  const dur = item.end - item.start;
  const widthPct = 100 / item.colCount;
  const leftPct = item.col * widthPct;

  return (
    <div
      onPointerDown={(e) => onPointerDown(e, blk, null)}
      className={`cal-event-block ${blk.optional ? 'is-optional' : ''} ${
        isDragging ? 'is-dragging' : ''
      }`}
      style={
        {
          top: `calc(${startHrs} * var(--hour-h) + 1px)`,
          height: `max(22px, calc(${durHrs} * var(--hour-h) - 2px))`,
          left: `calc(${leftPct}% + 4px)`,
          width: `calc(${widthPct}% - 8px)`,
          '--blk-accent': category.color,
          '--blk-bg': hexToRgba(category.color, isDark ? 0.26 : 0.14),
          '--blk-border': hexToRgba(category.color, isDark ? 0.48 : 0.32),
          '--blk-text': isDark ? '#f1f4f9' : '#161d26',
        } as React.CSSProperties
      }
    >
      <div
        className="cal-resize-handle top"
        onPointerDown={(e) => onPointerDown(e, blk, 'top')}
      />
      <div className="truncate text-[13px] font-semibold leading-snug">{blk.title}</div>
      {heightPx >= 32 && (
        <div className="truncate text-[11.5px] opacity-80 tabular-nums">
          {blk.start}–{blk.end}
          {heightPx >= 42 ? ` (${fmtDur(dur)})` : ''}
        </div>
      )}
      {heightPx >= 58 && blk.optional && (
        <span className="mt-0.5 inline-block rounded bg-black/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase">
          Opcional
        </span>
      )}
      {heightPx >= 76 && blk.notes && (
        <div className="mt-1 line-clamp-2 text-[11.5px] opacity-75">{blk.notes}</div>
      )}
      <div
        className="cal-resize-handle bottom"
        onPointerDown={(e) => onPointerDown(e, blk, 'bottom')}
      />
    </div>
  );
}
