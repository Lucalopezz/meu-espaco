import { FolderPlus, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { FolderTreeGroup } from './FolderTreeGroup';
import { FolderTreeItemRow } from './FolderTreeItemRow';

export interface FolderTreeFolder {
  id: string;
  name: string;
}

export interface FolderTreeItem {
  id: string;
  name: string;
  meta?: string;
  folderId: string | null;
  active: boolean;
  accentColor?: string;
}

export interface FolderTreeSidebarProps {
  title: string;
  itemKind: 'workout' | 'diet';
  newItemLabel: string;
  folders: FolderTreeFolder[];
  items: FolderTreeItem[];
  selectedItemId: string;
  sidebarOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectItem: (itemId: string) => void;
  onCreateItem: (folderId: string | null) => void;
  onCreateFolder: () => void;
  onEditFolder: (folder: FolderTreeFolder) => void;
  onMoveItemToFolder: (itemId: string, folderId: string | null) => void;
}

/**
 * Explorador em árvore (1 nível de profundidade) para organizar treinos ou dietas
 * em pastas e itens soltos na raiz, compondo `FolderTreeGroup` e `FolderTreeItemRow`.
 */
export function FolderTreeSidebar({
  title,
  itemKind,
  newItemLabel,
  folders,
  items,
  selectedItemId,
  sidebarOpen,
  mobileOpen,
  onCloseMobile,
  onSelectItem,
  onCreateItem,
  onCreateFolder,
  onEditFolder,
  onMoveItemToFolder,
}: FolderTreeSidebarProps) {
  const [collapsedById, setCollapsedById] = useState<Record<string, boolean>>({});
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);

  const validFolderIds = new Set(folders.map((f) => f.id));
  const itemsByFolder = new Map<string, FolderTreeItem[]>();
  const rootItems: FolderTreeItem[] = [];

  for (const item of items) {
    if (item.folderId && validFolderIds.has(item.folderId)) {
      const list = itemsByFolder.get(item.folderId) ?? [];
      list.push(item);
      itemsByFolder.set(item.folderId, list);
    } else {
      rootItems.push(item);
    }
  }

  const handleSelect = (itemId: string) => {
    onSelectItem(itemId);
    onCloseMobile();
  };

  const handleItemDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItemId(itemId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', itemId);
  };

  const handleItemDragEnd = () => {
    setDraggedItemId(null);
    setDragOverTarget(null);
  };

  const handleDropOnTarget = (targetFolderId: string | null) => {
    if (!draggedItemId) return;
    const item = items.find((i) => i.id === draggedItemId);
    if (item && (item.folderId ?? null) !== targetFolderId) {
      onMoveItemToFolder(draggedItemId, targetFolderId);
    }
    handleItemDragEnd();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`no-print flex w-[288px] max-w-[88vw] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] transition-all ${
          mobileOpen
            ? 'fixed inset-y-0 left-0 z-50 shadow-2xl lg:static lg:shadow-none'
            : 'hidden'
        } ${sidebarOpen ? 'lg:flex' : 'lg:hidden'}`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-light)] px-4 py-3">
          <span className="text-sm font-bold text-[var(--text)]">{title}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onCreateFolder}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
              title="Criar nova pasta"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              <span>Pasta</span>
            </button>
            <button
              type="button"
              onClick={() => onCreateItem(null)}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--primary)] px-2.5 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] cursor-pointer"
              title={newItemLabel}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Novo</span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] lg:hidden cursor-pointer"
              title="Fechar painel"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-3">
          {folders.length > 0 && (
            <div className="space-y-1.5">
              {folders.map((folder) => (
                <FolderTreeGroup
                  key={folder.id}
                  folder={folder}
                  items={itemsByFolder.get(folder.id) ?? []}
                  itemKind={itemKind}
                  selectedItemId={selectedItemId}
                  isCollapsed={Boolean(collapsedById[folder.id])}
                  isDragOver={dragOverTarget === folder.id}
                  draggedItemId={draggedItemId}
                  onToggleCollapse={() =>
                    setCollapsedById((prev) => ({ ...prev, [folder.id]: !prev[folder.id] }))
                  }
                  onCreateItemInFolder={() => {
                    setCollapsedById((prev) => ({ ...prev, [folder.id]: false }));
                    onCreateItem(folder.id);
                  }}
                  onEditFolder={() => onEditFolder(folder)}
                  onSelectItem={handleSelect}
                  onItemDragStart={handleItemDragStart}
                  onItemDragEnd={handleItemDragEnd}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverTarget !== folder.id) setDragOverTarget(folder.id);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setDragOverTarget((cur) => (cur === folder.id ? null : cur));
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnTarget(folder.id);
                  }}
                />
              ))}
            </div>
          )}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (dragOverTarget !== '__root__') setDragOverTarget('__root__');
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setDragOverTarget((cur) => (cur === '__root__' ? null : cur));
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDropOnTarget(null);
            }}
            className={`space-y-1 rounded-xl border p-1 transition ${
              dragOverTarget === '__root__'
                ? 'border-dashed border-[var(--primary)] bg-[var(--primary-soft)]/40'
                : 'border-transparent'
            }`}
          >
            {folders.length > 0 && (
              <div className="px-2 pt-1 pb-0.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Sem pasta ({rootItems.length})
              </div>
            )}

            {rootItems.length === 0 ? (
              folders.length > 0 ? (
                <div className="px-2 py-2 text-[11.5px] text-[var(--text-muted)]">
                  Arraste aqui para remover de uma pasta.
                </div>
              ) : (
                <div className="px-2 py-4 text-center text-xs text-[var(--text-muted)]">
                  Nenhum item cadastrado ainda.
                </div>
              )
            ) : (
              rootItems.map((item) => (
                <FolderTreeItemRow
                  key={item.id}
                  item={item}
                  itemKind={itemKind}
                  isSelected={item.id === selectedItemId}
                  isDragging={draggedItemId === item.id}
                  onSelect={() => handleSelect(item.id)}
                  onDragStart={(e) => handleItemDragStart(e, item.id)}
                  onDragEnd={handleItemDragEnd}
                />
              ))
            )}
          </div>
        </div>

        <div className="border-t border-[var(--border-light)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
          Clique para visualizar sem alterar o ativo. Arraste itens ou use o seletor de pasta no
          cabeçalho para organizar.
        </div>
      </aside>
    </>
  );
}
