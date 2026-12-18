/**
 * ImagePicker Component
 * Reusable component for selecting images from gallery or camera
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  ActivityIndicator,
  Pressable,
  Platform,
} from 'react-native';
import { Camera, Image as ImageIcon, X, Trash2 } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Animatable from 'react-native-animatable';
import { haptics } from '@/utils/haptics';
import { showToast } from '@/utils/toast';
import { ConfirmDialog } from './ConfirmDialog';
import { compressImage, generateUniqueFilename, uriToFile, FileInfo } from '@/utils/file';

interface ImagePickerProps {
  /** Callback when image is selected */
  onImageSelected: (uri: string, file: FileInfo) => void;
  /** Current image URI to display */
  currentImage?: string | null;
  /** Placeholder text when no image */
  placeholder?: string;
  /** Whether to allow camera option */
  allowCamera?: boolean;
  /** Whether to allow gallery option */
  allowGallery?: boolean;
  /** Whether to show remove button */
  allowRemove?: boolean;
  /** Aspect ratio for image cropping */
  aspect?: [number, number];
  /** Whether to compress image before returning */
  compress?: boolean;
  /** Max width for compressed image */
  maxWidth?: number;
  /** Max height for compressed image */
  maxHeight?: number;
  /** Quality for compressed image (0-1) */
  quality?: number;
  /** Custom container styles */
  containerClassName?: string;
  /** Image size (width/height) */
  size?: number;
  /** Loading state */
  isLoading?: boolean;
  /** Callback when image is removed */
  onImageRemoved?: () => void;
}

export const ImagePickerComponent: React.FC<ImagePickerProps> = ({
  onImageSelected,
  currentImage,
  placeholder = 'Selecionar imagem',
  allowCamera = true,
  allowGallery = true,
  allowRemove = true,
  aspect = [1, 1],
  compress = true,
  maxWidth = 800,
  maxHeight = 800,
  quality = 0.8,
  containerClassName = '',
  size = 120,
  isLoading = false,
  onImageRemoved,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  /**
   * Process selected image (compress if needed)
   */
  const processImage = useCallback(async (uri: string): Promise<void> => {
    try {
      setIsProcessing(true);
      haptics.light();

      let finalUri = uri;

      // Compress image if enabled
      if (compress) {
        finalUri = await compressImage(uri, {
          width: maxWidth,
          height: maxHeight,
          quality,
          format: 'jpeg',
        });
      }

      // Generate filename
      const filename = generateUniqueFilename('image', 'jpg');
      
      // Convert to FileInfo
      const fileInfo = uriToFile(finalUri, filename, 'image/jpeg');

      onImageSelected(finalUri, fileInfo);
    } catch (error) {
      if (__DEV__) console.error('Error processing image:', error);
      showToast.error('Não foi possível processar a imagem');
    } finally {
      setIsProcessing(false);
      setIsModalVisible(false);
    }
  }, [compress, maxWidth, maxHeight, quality, onImageSelected]);

  /**
   * Pick image from gallery
   */
  const pickFromGallery = useCallback(async (): Promise<void> => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        showToast.warning('Permita o acesso à galeria nas definições do dispositivo');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect,
        quality: 1, // Original quality - we'll compress after
      });

      if (!result.canceled && result.assets[0]) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      if (__DEV__) console.error('Error picking from gallery:', error);
      showToast.error('Não foi possível selecionar a imagem');
    }
  }, [aspect, processImage]);

  /**
   * Take photo with camera
   */
  const takePhoto = useCallback(async (): Promise<void> => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        showToast.warning('Permita o acesso à câmara nas definições do dispositivo');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      if (__DEV__) console.error('Error taking photo:', error);
      showToast.error('Não foi possível tirar a foto');
    }
  }, [aspect, processImage]);

  /**
   * Remove selected image
   */
  const [confirmRemove, setConfirmRemove] = useState(false);
  const handleRemove = useCallback((): void => {
    haptics.medium();
    setIsModalVisible(false);
    setConfirmRemove(true);
  }, []);

  /**
   * Handle main press (open modal or gallery)
   */
  const handlePress = useCallback((): void => {
    const cameraAvailable = allowCamera && Platform.OS !== 'web';
    if ((currentImage && allowRemove) || (cameraAvailable && allowGallery)) {
      // Several options (camera / gallery / remove): let the user choose
      setIsModalVisible(true);
    } else if (cameraAvailable) {
      takePhoto();
    } else if (allowGallery) {
      // Otherwise go directly to gallery
      pickFromGallery();
    }
  }, [currentImage, allowRemove, allowCamera, allowGallery, pickFromGallery, takePhoto]);

  return (
    <View className={containerClassName}>
      {/* Main Image/Placeholder Button */}
      <TouchableOpacity
        onPress={handlePress}
        disabled={isLoading || isProcessing}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={currentImage ? 'Alterar foto de perfil' : placeholder}
        accessibilityState={{ busy: isLoading || isProcessing }}
        style={{ width: size, height: size }}
        className="rounded-full overflow-hidden bg-gray-200 border-2 border-gray-100"
      >
        {currentImage ? (
          <Image
            source={{ uri: currentImage }}
            style={{ width: size, height: size }}
            className="rounded-full"
            resizeMode="cover"
          />
        ) : (
          <View 
            style={{ width: size, height: size }}
            className="items-center justify-center bg-gray-100"
          >
            <ImageIcon size={size * 0.3} color="#9CA3AF" />
            <Text className="text-xs text-gray-400 mt-1 text-center px-2">
              {placeholder}
            </Text>
          </View>
        )}

        {/* Loading Overlay */}
        {(isLoading || isProcessing) && (
          <View 
            style={{ width: size, height: size }}
            className="absolute inset-0 bg-black/50 items-center justify-center rounded-full"
          >
            <ActivityIndicator size="small" color="#FFFFFF" />
          </View>
        )}

        {/* Edit Badge */}
        {!isLoading && !isProcessing && (
          <View className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary items-center justify-center border-2 border-white">
            <Camera size={14} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>

      {/* Selection Modal */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <Pressable
          className="flex-1 bg-black/50 justify-end"
          onPress={() => setIsModalVisible(false)}
        >
          <Animatable.View
            animation="slideInUp"
            duration={300}
            className="bg-white rounded-t-3xl p-6"
          >
            {/* Modal Header */}
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-lg font-semibold text-gray-900">
                {currentImage ? 'Alterar foto' : 'Selecionar foto'}
              </Text>
              <TouchableOpacity
                onPress={() => setIsModalVisible(false)}
                className="w-11 h-11 rounded-full bg-gray-100 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel="Fechar"
              >
                <X size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Options */}
            <View className="space-y-3">
              {allowGallery && (
                <TouchableOpacity
                  onPress={pickFromGallery}
                  className="flex-row items-center p-4 bg-gray-50 rounded-xl active:bg-gray-100"
                >
                  <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3">
                    <ImageIcon size={20} color="#0E64D2" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">Galeria</Text>
                    <Text className="text-sm text-gray-500">Escolher da galeria</Text>
                  </View>
                </TouchableOpacity>
              )}

              {allowCamera && Platform.OS !== 'web' && (
                <TouchableOpacity
                  onPress={takePhoto}
                  className="flex-row items-center p-4 bg-gray-50 rounded-xl active:bg-gray-100"
                >
                  <View className="w-10 h-10 rounded-full bg-secondary/10 items-center justify-center mr-3">
                    <Camera size={20} color="#10B981" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">Câmera</Text>
                    <Text className="text-sm text-gray-500">Tirar uma foto</Text>
                  </View>
                </TouchableOpacity>
              )}

              {currentImage && allowRemove && (
                <TouchableOpacity
                  onPress={handleRemove}
                  className="flex-row items-center p-4 bg-red-50 rounded-xl active:bg-red-100"
                >
                  <View className="w-10 h-10 rounded-full bg-red-100 items-center justify-center mr-3">
                    <Trash2 size={20} color="#EF4444" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium text-red-600">Remover</Text>
                    <Text className="text-sm text-red-400">Apagar a foto atual</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>

            {/* Cancel Button */}
            <TouchableOpacity
              onPress={() => setIsModalVisible(false)}
              className="mt-6 p-4 bg-gray-100 rounded-xl items-center"
            >
              <Text className="font-medium text-gray-700">Cancelar</Text>
            </TouchableOpacity>
          </Animatable.View>
        </Pressable>
      </Modal>

      <ConfirmDialog
        visible={confirmRemove}
        title="Remover foto"
        message="Tem a certeza de que pretende remover esta foto?"
        confirmLabel="Remover"
        destructive
        onConfirm={() => {
          setConfirmRemove(false);
          onImageRemoved?.();
        }}
        onCancel={() => setConfirmRemove(false)}
      />
    </View>
  );
};

export default ImagePickerComponent;
