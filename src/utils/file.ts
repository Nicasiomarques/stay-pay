/**
 * File utilities for handling uploads in React Native
 */

import {
  ImageManipulator,
  SaveFormat,
  type ImageResult,
  type SaveOptions,
} from 'expo-image-manipulator';
import { Platform } from 'react-native';

/** Resize an image and save it (contextual ImageManipulator API; replaces deprecated manipulateAsync). */
const resizeAndSave = async (
  uri: string,
  size: { width: number; height?: number },
  saveOptions: SaveOptions
): Promise<ImageResult> => {
  const context = ImageManipulator.manipulate(uri);
  context.resize(size);
  const image = await context.renderAsync();
  try {
    return await image.saveAsync(saveOptions);
  } finally {
    context.release();
    image.release();
  }
};

export interface FileInfo {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

/**
 * Convert a URI (from image picker) to a File object compatible with FormData
 * @param uri - The file URI (e.g., from ImagePicker)
 * @param filename - Desired filename
 * @param type - MIME type
 * @returns File-like object compatible with FormData
 */
export const uriToFile = (
  uri: string,
  filename: string,
  type: string = 'image/jpeg'
): FileInfo => {
  // Normalize URI for different platforms
  const normalizedUri = Platform.OS === 'ios' 
    ? uri.replace('file://', '') 
    : uri;

  return {
    uri: normalizedUri,
    name: filename,
    type,
  };
};

/**
 * Compress an image before upload
 * @param uri - Image URI
 * @param options - Compression options
 * @returns Compressed image URI
 */
export const compressImage = async (
  uri: string,
  options: {
    width?: number;
    height?: number;
    quality?: number; // 0-1
    format?: 'jpeg' | 'png';
  } = {}
): Promise<string> => {
  const {
    width = 800,
    height,
    quality = 0.8,
    format = 'jpeg',
  } = options;

  try {
    const manipResult = await resizeAndSave(uri, height ? { width, height } : { width }, {
      compress: quality,
      format: format === 'jpeg' ? SaveFormat.JPEG : SaveFormat.PNG,
    });

    return manipResult.uri;
  } catch (error) {
    if (__DEV__) console.warn('Error compressing image:', error);
    throw new Error('Falha ao comprimir imagem');
  }
};

/**
 * Get file size in MB
 * @param bytes - File size in bytes
 * @returns Size in MB
 */
export const getFileSizeInMB = (bytes: number): number => {
  return bytes / (1024 * 1024);
};

/**
 * Format file size for display
 * @param bytes - File size in bytes
 * @returns Formatted string (e.g., "2.5 MB")
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

/**
 * Validate file size
 * @param sizeInBytes - File size in bytes
 * @param maxSizeMB - Maximum allowed size in MB
 * @returns boolean
 */
export const isValidFileSize = (sizeInBytes: number, maxSizeMB: number = 10): boolean => {
  return getFileSizeInMB(sizeInBytes) <= maxSizeMB;
};

/**
 * Validate image type
 * @param type - MIME type
 * @returns boolean
 */
export const isValidImageType = (type: string): boolean => {
  const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
  return validTypes.includes(type.toLowerCase());
};

/**
 * Generate a unique filename
 * @param prefix - Optional prefix
 * @param extension - File extension
 * @returns Unique filename
 */
export const generateUniqueFilename = (
  prefix: string = 'file',
  extension: string = 'jpg'
): string => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}_${timestamp}_${random}.${extension}`;
};

/**
 * Converts an image to a JPEG data URL ("data:image/jpeg;base64,...").
 * Used for the avatar upload (POST /users/avatar expects a base64 data URL, max ~3 MB).
 */
export const imageUriToBase64DataUrl = async (
  uri: string,
  options: { width?: number; quality?: number } = {}
): Promise<string> => {
  const { width = 400, quality = 0.7 } = options;
  const result = await resizeAndSave(uri, { width }, {
    compress: quality,
    format: SaveFormat.JPEG,
    base64: true,
  });
  if (!result.base64) {
    throw new Error('Falha ao processar imagem');
  }
  return `data:image/jpeg;base64,${result.base64}`;
};
