import type { CreateUserNoteInput, UpdateUserNoteInput, UserNote } from '@meu-espaco/shared';
import { useCallback, useEffect, useState } from 'react';
import { notesApi } from '../lib/api';

export interface UseUserNotesResult {
  notes: UserNote[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  reload: () => Promise<void>;
  createNote: (payload: CreateUserNoteInput) => Promise<UserNote>;
  updateNote: (id: string, payload: UpdateUserNoteInput) => Promise<UserNote>;
  deleteNote: (id: string) => Promise<void>;
  clearError: () => void;
}

/**
 * Hook de gerenciamento de notas pessoais em Markdown na Biblioteca, sincronizando
 * com a API REST `/api/notes` e reagindo a eventos de atualização em tempo real.
 */
export function useUserNotes(syncTick = 0): UseUserNotesResult {
  const [notes, setNotes] = useState<UserNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const list = await notesApi.list();
      setNotes(Array.isArray(list) ? list : []);
    } catch {
      // Mantém lista atual sem bloquear os guias offline em caso de erro transitório
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload, syncTick]);

  const createNote = useCallback(async (payload: CreateUserNoteInput): Promise<UserNote> => {
    setSaving(true);
    setError(null);
    try {
      const created = await notesApi.create(payload);
      setNotes((prev) => sortUserNotes([created, ...prev.filter((n) => n.id !== created.id)]));
      return created;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível criar a nota.';
      setError(msg);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const updateNote = useCallback(
    async (id: string, payload: UpdateUserNoteInput): Promise<UserNote> => {
      setSaving(true);
      setError(null);
      try {
        const updated = await notesApi.update(id, payload);
        setNotes((prev) => sortUserNotes(prev.map((n) => (n.id === id ? updated : n))));
        return updated;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Não foi possível atualizar a nota.';
        setError(msg);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const deleteNote = useCallback(async (id: string): Promise<void> => {
    setSaving(true);
    setError(null);
    try {
      await notesApi.remove(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Não foi possível excluir a nota.';
      setError(msg);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    notes,
    loading,
    saving,
    error,
    reload,
    createNote,
    updateNote,
    deleteNote,
    clearError,
  };
}

/**
 * Ordena notas pessoais priorizando notas fixadas e, em seguida, as atualizadas mais recentemente.
 */
function sortUserNotes(list: UserNote[]): UserNote[] {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}
