/**
 * React Query hooks for file uploads
 */

import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { getUploadGateway } from "@/config/dependencies";
import { UploadResponse } from "@/types/dto/upload.dto";
import { showToast } from "@/utils";
import { haptics } from "@/utils/haptics";

/**
 * Hook to upload a generic file
 */
export const useUploadFile = (
  options?: UseMutationOptions<
    UploadResponse,
    Error,
    {
      file: FormData | File;
      folder?: string;
      onProgress?: (progress: number) => void;
      signal?: AbortSignal;
    }
  >
) => {
  return useMutation({
    mutationFn: ({ file, folder, onProgress, signal }) => {
      haptics.light();
      return getUploadGateway().uploadFile(file, folder, onProgress, signal);
    },
    onSuccess: () => {
      showToast.success('Arquivo enviado com sucesso!');
    },
    onError: (error) => {
      console.error('Upload error:', error);
      showToast.error('Erro ao enviar arquivo. Tente novamente.');
    },
    ...options,
  });
};

/**
 * Hook to upload avatar
 */
export const useUploadAvatarMutation = (
  options?: UseMutationOptions<
    UploadResponse,
    Error,
    {
      file: File | FormData;
      signal?: AbortSignal;
    }
  >
) => {
  return useMutation({
    mutationFn: ({ file, signal }) => {
      haptics.medium();
      return getUploadGateway().uploadAvatar(file, signal);
    },
    onSuccess: () => {
      haptics.heavy();
      showToast.success('Avatar atualizado com sucesso!');
    },
    onError: (error) => {
      console.error('Avatar upload error:', error);
      showToast.error('Erro ao atualizar avatar. Tente novamente.');
    },
    ...options,
  });
};

/**
 * Create an AbortController for upload cancellation
 * @returns AbortController instance
 */
export const createUploadAbortController = (): AbortController => {
  return new AbortController();
};
