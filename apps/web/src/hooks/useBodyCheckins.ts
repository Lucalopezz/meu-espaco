import type {
  BodyCheckinsResponse,
  CheckinPhoto,
  UpdateCheckinPhotoInput,
  UploadCheckinPhotoInput,
} from '@meu-espaco/shared';
import { useCallback, useEffect, useState } from 'react';
import { checkinsApi } from '../lib/api';

export interface UseBodyCheckinsResult {
  data: BodyCheckinsResponse | null;
  loading: boolean;
  uploading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  uploadPhoto: (payload: UploadCheckinPhotoInput) => Promise<CheckinPhoto>;
  updatePhoto: (id: string, payload: UpdateCheckinPhotoInput) => Promise<CheckinPhoto>;
  deletePhoto: (id: string) => Promise<void>;
  clearError: () => void;
}

/**
 * Hook de estado e integração com a API `/api/profile/checkins` para gerenciar
 * check-ins físicos com fotos criptografadas e vínculo automático ao peso diário.
 */
export function useBodyCheckins(syncTick = 0): UseBodyCheckinsResult {
  const [data, setData] = useState<BodyCheckinsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const res = await checkinsApi.list();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar check-ins.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload, syncTick]);

  const uploadPhoto = useCallback(
    async (payload: UploadCheckinPhotoInput): Promise<CheckinPhoto> => {
      setUploading(true);
      setError(null);
      try {
        const created = await checkinsApi.uploadPhoto(payload);
        await reload();
        return created;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Não foi possível enviar a foto.';
        setError(msg);
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [reload]
  );

  const updatePhoto = useCallback(
    async (id: string, payload: UpdateCheckinPhotoInput): Promise<CheckinPhoto> => {
      setUploading(true);
      setError(null);
      try {
        const updated = await checkinsApi.updatePhoto(id, payload);
        await reload();
        return updated;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Não foi possível atualizar a foto.';
        setError(msg);
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [reload]
  );

  const deletePhoto = useCallback(
    async (id: string): Promise<void> => {
      setUploading(true);
      setError(null);
      try {
        await checkinsApi.deletePhoto(id);
        await reload();
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Não foi possível excluir a foto.';
        setError(msg);
        throw err;
      } finally {
        setUploading(false);
      }
    },
    [reload]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    data,
    loading,
    uploading,
    error,
    reload,
    uploadPhoto,
    updatePhoto,
    deletePhoto,
    clearError,
  };
}
