import type { RoutineBlock } from '@meu-espaco/shared';
import { useState } from 'react';
import type {
  ActiveColumn,
  MoveOrResizeBlockOptions,
  OpenBlockModalOptions,
} from '../components/calendar/CalendarGrid';
import { fmtTime, parseMin, snapMin } from '../lib/time';

export interface CalendarDragGhost {
  colKey: string;
  startMin: number;
  endMin: number;
  title: string;
  isCopy: boolean;
  draggingBlockId: string;
}

export interface UseCalendarGridPointerOptions {
  startH: number;
  endH: number;
  hourH: number;
  step: number;
  onOpenBlockModal: (opts: OpenBlockModalOptions) => void;
  onMoveOrResizeBlock: (opts: MoveOrResizeBlockOptions) => void;
}

/**
 * Localiza o elemento DOM de coluna (`.js-routine-col`) sob as coordenadas do ponteiro.
 */
function findColumnElAtPoint(clientX: number, clientY: number): HTMLElement | null {
  const els = document.querySelectorAll<HTMLElement>('.js-routine-col');
  for (const el of els) {
    const rect = el.getBoundingClientRect();
    if (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top - 40 &&
      clientY <= rect.bottom + 40
    ) {
      return el;
    }
  }
  return null;
}

/**
 * Custom hook que concentra as interações de ponteiro da grade horária
 * (arrastar, copiar com Alt, redimensionar borda superior/inferior e clique em espaço vazio).
 */
export function useCalendarGridPointer({
  startH,
  endH,
  hourH,
  step,
  onOpenBlockModal,
  onMoveOrResizeBlock,
}: UseCalendarGridPointerOptions) {
  const [dragGhost, setDragGhost] = useState<CalendarDragGhost | null>(null);

  const handleBlockPointerDown = (
    e: React.PointerEvent,
    col: ActiveColumn,
    block: RoutineBlock,
    resizeEdge: 'top' | 'bottom' | null
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();

    if (e.pointerType === 'touch' && !resizeEdge) {
      let moved = false;
      const sx = e.clientX;
      const sy = e.clientY;
      const onMove = (ev: PointerEvent) => {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) moved = true;
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        if (!moved) onOpenBlockModal({ routineId: col.routine.id, block });
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      return;
    }

    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const origStart = parseMin(block.start);
    const origEnd = parseMin(block.end);
    const duration = origEnd - origStart;
    const minGrid = startH * 60;
    const maxGrid = endH * 60;

    let started = false;
    let targetColKey = col.colKey;
    let targetRoutineId = col.routine.id;
    let previewStart = origStart;
    let previewEnd = origEnd;
    let isCopy = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!started && Math.hypot(dx, dy) < 5) return;
      if (!started) {
        started = true;
        document.body.style.userSelect = 'none';
      }

      isCopy = ev.altKey && !resizeEdge;
      const deltaMin = (dy / hourH) * 60;

      if (resizeEdge === 'bottom') {
        previewStart = origStart;
        previewEnd = Math.min(maxGrid, Math.max(origStart + step, snapMin(origEnd + deltaMin, step)));
      } else if (resizeEdge === 'top') {
        previewEnd = origEnd;
        previewStart = Math.max(minGrid, Math.min(origEnd - step, snapMin(origStart + deltaMin, step)));
      } else {
        const hoverCol = findColumnElAtPoint(ev.clientX, ev.clientY);
        if (hoverCol) {
          targetColKey = hoverCol.dataset.colKey || col.colKey;
          targetRoutineId = hoverCol.dataset.routineId || col.routine.id;
        }
        let ns = snapMin(origStart + deltaMin, step);
        ns = Math.max(minGrid, Math.min(maxGrid - duration, ns));
        previewStart = ns;
        previewEnd = ns + duration;
      }

      setDragGhost({
        colKey: targetColKey,
        startMin: previewStart,
        endMin: previewEnd,
        title: block.title,
        isCopy,
        draggingBlockId: block.id,
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.body.style.userSelect = '';
      setDragGhost(null);

      if (!started) {
        onOpenBlockModal({ routineId: col.routine.id, block });
        return;
      }

      const changed =
        previewStart !== origStart ||
        previewEnd !== origEnd ||
        targetRoutineId !== col.routine.id ||
        isCopy;

      if (changed) {
        onMoveOrResizeBlock({
          sourceRoutineId: col.routine.id,
          targetRoutineId,
          block,
          newStart: fmtTime(previewStart),
          newEnd: fmtTime(previewEnd),
          isCopy,
        });
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleEmptyColClick = (e: React.MouseEvent<HTMLDivElement>, routineId: string) => {
    if ((e.target as HTMLElement).closest('.cal-event-block')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const clickedMin = snapMin(startH * 60 + (y / hourH) * 60, step);
    const endMin = Math.min(endH * 60, clickedMin + 60);
    if (endMin > clickedMin) {
      onOpenBlockModal({
        routineId,
        start: fmtTime(clickedMin),
        end: fmtTime(endMin),
      });
    }
  };

  return {
    dragGhost,
    handleBlockPointerDown,
    handleEmptyColClick,
  };
}
