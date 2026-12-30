import { CheckCircle2, Dumbbell, GripVertical } from 'lucide-react';
import type { FolderTreeItem } from './FolderTreeSidebar';

export interface FolderTreeItemRowProps {
  item: FolderTreeItem;
  itemKind: 'workout' | 'diet';
  isSelected: boolean;
  isDragging: boolean;
  onSelect: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: () => void;
}

/**
 * Linha arrastável de um item (plano de treino ou dieta) dentro do explorador de pastas.
 */
export function FolderTreeItemRow({
  item,
  itemKind,
  isSelected,
  isDragging,
  onSelect,
  onDragStart,
  onDragEnd,
}: FolderTreeItemRowProps) {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 transition select-none ${
        isSelected
          ? 'border-[var(--primary)]/50 bg-[var(--primary-soft)] text-[var(--primary)]'
          : 'border-transparent text-[var(--text)] hover:bg-[var(--bg-hover)]'
      } ${isDragging ? 'opacity-45' : ''}`}
    >
      <GripVertical
        className="hidden h-3.5 w-3.5 shrink-0 cursor-grab text-[var(--text-muted)] opacity-50 group-hover:opacity-100 lg:inline"
        aria-hidden="true"
      />

      {itemKind === 'workout' ? (
        <Dumbbell
          className={`h-4 w-4 shrink-0 ${
            isSelected ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
          }`}
        />
      ) : (
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ background: item.accentColor || '#e67c00' }}
        />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-sm font-semibold">{item.name}</span>
        </div>
        {item.meta && (
          <div
            className={`truncate text-[11px] tabular-nums ${
              isSelected ? 'text-[var(--primary)]/80' : 'text-[var(--text-muted)]'
            }`}
          >
            {item.meta}
          </div>
        )}
      </div>

      {item.active && (
        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--success)]"
          title="Ativo atualmente"
        >
          <CheckCircle2 className="h-3 w-3" />
          Ativo
        </span>
      )}
    </div>
  );
}
