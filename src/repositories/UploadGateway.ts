/**
 * Upload Gateway
 * Handles file uploads to the backend
 */

import { IHttpClient } from "@/lib/httpClient";
import { UploadResponse } from "@/types/dto/upload.dto";

export const createUploadGateway = (httpClient: IHttpClient) => {
  /**
   * Upload a file to the server
   * @param file - File to upload (FormData or File)
   * @param folder - Optional folder path
   * @param onProgress - Optional callback for upload progress
   * @param signal - Optional AbortController signal for cancellation
   */
  const uploadFile = async (
    file: FormData | File,
    folder?: string,
    onProgress?: (progress: number) => void,
    signal?: AbortSignal
  ): Promise<UploadResponse> => {
    const formData = file instanceof FormData 
      ? file 
      : createFormData(file, folder);

    // Add folder to FormData if provided and not already a FormData
    if (!(file instanceof FormData) && folder) {
      formData.append('folder', folder);
    }

    const response = await httpClient.post<UploadResponse>(
      '/upload',
      formData,
      {
        // Não definir Content-Type - deixar o fetch definir automaticamente com boundary
        headers: {
          // Headers customizados sem Content-Type
        },
        timeout: 120000, // 2 minutos para uploads grandes
        signal,
      }
    );

    return response.data;
  };

  /**
   * Upload avatar specifically for user profile
   * @param file - Image file to upload
   * @param signal - Optional AbortController signal
   */
  const uploadAvatar = async (
    file: File | FormData,
    signal?: AbortSignal
  ): Promise<UploadResponse> => {
    const formData = file instanceof FormData 
      ? file 
      : createFormData(file, 'avatars');

    const response = await httpClient.post<UploadResponse>(
      '/users/profile/avatar',
      formData,
      {
        headers: {
          // Headers customizados sem Content-Type
        },
        timeout: 60000, // 1 minuto para avatares
        signal,
      }
    );

    return response.data;
  };

  /**
   * Create FormData from File
   */
  const createFormData = (file: File, folder?: string): FormData => {
    const formData = new FormData();
    
    // Para React Native, precisamos usar o formato específico
    formData.append('file', {
      uri: (file as any).uri || file.name,
      type: (file as any).type || 'image/jpeg',
      name: file.name || 'upload.jpg',
    } as any);

    if (folder) {
      formData.append('folder', folder);
    }

    return formData;
  };

  return {
    uploadFile,
    uploadAvatar,
  };
};

export type UploadGateway = ReturnType<typeof createUploadGateway>;
