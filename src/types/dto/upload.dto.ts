/**
 * Data Transfer Objects (DTOs) for Upload API
 */

export interface UploadResponse {
  url: string;
  filename: string;
  size?: number;
  mimetype?: string;
}

export interface UploadRequestDTO {
  file: FormData;
  folder?: string;
}
