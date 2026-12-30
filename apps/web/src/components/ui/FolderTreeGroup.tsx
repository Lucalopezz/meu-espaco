import { ChevronDown, ChevronRight, Folder, FolderOpen, Pencil, Plus } from 'lucide-react';
import { FolderTreeItemRow } from './FolderTreeItemRow';
import type { FolderTreeFolder, FolderTreeItem } from './FolderTreeSidebar';

export interface FolderTreeGroupProps {
  folder: FolderTreeFolder;
  items: FolderTreeItem[];
  itemKind: 'workout' | 'diet';
  selectedItemId: string;
  isCollapsed: boolean;
  isDragOver: boolean;
  draggedItemId: string | null;
  onToggleCollapse: () => void;
  onCreateItemInFolder: () => void;
  onEditFolder: () => void;
  onSelectItem: (itemId: string) => void;
  onItemDragStart: (e: React.DragEvent, itemId: string) => void;
  onItemDragEnd: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
}

/**
 * Grupo expansível de uma pasta (1 nível) no explorador lateral, atuando também
 * como zona de drop para arrastar e organizar itens entre pastas.
 */
export function FolderTreeGroup({
  folder,
  items,
  itemKind,
  selectedItemId,
  isCollapsed,
  isDragOver,
  draggedItemId,
  onToggleCollapse,
  onCreateItemInFolder,
  onEditFolder,
  onSelectItem,
  onItemDragStart,
  onItemDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
}: FolderTreeGroupProps) {
  const hasActiveInside = items.some((i) => i.active);

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`rounded-xl border transition ${
        isDragOver ? 'border-[var(--primary)] bg-[var(--primary-soft)]/50' : 'border-transparent'
      }`}
    >
      <div className="group flex min-h-[38px] items-center gap-1 rounded-xl px-2 py-1 hover:bg-[var(--bg-hover)]">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          )}
          {isCollapsed ? (
            <Folder className="h-4 w-4 shrink-0 text-[var(--warn)]" />
          ) : (
            <FolderOpen className="h-4 w-4 shrink-0 text-[var(--warn)]" />
          )}
          <span className="truncate text-xs font-bold text-[var(--text)]">{folder.name}</span>
          <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-[var(--text-muted)]">
            {items.length}
          </span>
          {isCollapsed && hasActiveInside && (
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-[var(--success)]"
              title="Contém item ativo"
            />
          )}
        </button>

        <div className="flex shrink-0 items-center gap-0.5 opacity-80 group-hover:opacity-100">
          <button
            type="button"
            onClick={onCreateItemInFolder}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--primary)] cursor-pointer"
            title={`Criar em "${folder.name}"`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onEditFolder}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text)] cursor-pointer"
            title={`Editar pasta "${folder.name}"`}
          >
            <Pencil className="h-3 w-3" />
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="mt-1 ml-3 space-y-1 border-l border-[var(--border)] pl-2.5 pb-1">
          {items.length === 0 ? (
            <div className="px-2 py-2 text-[11.5px] text-[var(--text-muted)]">
              Pasta vazia — arraste um item ou clique em +
            </div>
          ) : (
            items.map((item) => (
              <FolderTreeItemRow
                key={item.id}
                item={item}
                itemKind={itemKind}
                isSelected={item.id === selectedItemId}
                isDragging={draggedItemId === item.id}
                onSelect={() => onSelectItem(item.id)}
                onDragStart={(e) => onItemDragStart(e, item.id)}
                onDragEnd={onItemDragEnd}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
