import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  ActivityIndicator,
  Pressable,
  FlatList,
} from 'react-native';
import { Camera, Image as ImageIcon, X, Trash2, Star, ChevronLeft, ChevronRight } from 'lucide-react-native';
import * as ExpoImagePicker from 'expo-image-picker';
import * as Animatable from 'react-native-animatable';
import { haptics } from '@/utils/haptics';
import { showToast } from '@/utils/toast';
import { compressImage, generateUniqueFilename, uriToFile, FileInfo } from '@/utils/file';

export interface SelectedImage {
  uri: string;
  file?: FileInfo;
  isThumbnail: boolean;
}

interface MultiImagePickerProps {
  images: SelectedImage[];
  onImagesChange: (images: SelectedImage[]) => void;
  maxImages?: number;
  allowCamera?: boolean;
  compress?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  isLoading?: boolean;
}

export const MultiImagePicker: React.FC<MultiImagePickerProps> = ({
  images,
  onImagesChange,
  maxImages = 10,
  allowCamera = true,
  compress = true,
  maxWidth = 800,
  maxHeight = 800,
  quality = 0.8,
  isLoading = false,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const processImage = useCallback(async (uri: string): Promise<string> => {
    let finalUri = uri;
    if (compress) {
      finalUri = await compressImage(uri, {
        width: maxWidth,
        height: maxHeight,
        quality,
        format: 'jpeg',
      });
    }
    return finalUri;
  }, [compress, maxWidth, maxHeight, quality]);

  const addImages = useCallback(async (uris: string[]) => {
    try {
      setIsProcessing(true);
      haptics.light();

      const processed = await Promise.all(uris.map(processImage));
      const newImages: SelectedImage[] = processed.map((uri, i) => {
        const filename = generateUniqueFilename('image', 'jpg');
        const file = uriToFile(uri, filename, 'image/jpeg');
        return {
          uri,
          file,
          isThumbnail: images.length === 0 && i === 0,
        };
      });

      onImagesChange([...images, ...newImages]);
    } catch (error) {
      if (__DEV__) console.error('Error processing images:', error);
      showToast.error('Não foi possível processar as imagens');
    } finally {
      setIsProcessing(false);
      setIsModalVisible(false);
    }
  }, [images, processImage, onImagesChange]);

  const pickFromGallery = useCallback(async () => {
    try {
      const { status } = await ExpoImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        showToast.warning('Permita o acesso à galeria nas definições do dispositivo');
        return;
      }

      const result = await ExpoImagePicker.launchImageLibraryAsync({
        mediaTypes: ExpoImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 1,
        selectionLimit: maxImages - images.length,
      });

      if (!result.canceled && result.assets.length > 0) {
        await addImages(result.assets.map((a) => a.uri));
      }
    } catch (error) {
      if (__DEV__) console.error('Error picking from gallery:', error);
      showToast.error('Não foi possível selecionar as imagens');
    }
  }, [addImages, images.length, maxImages]);

  const takePhoto = useCallback(async () => {
    try {
      const { status } = await ExpoImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        showToast.warning('Permita o acesso à câmara nas definições do dispositivo');
        return;
      }

      const result = await ExpoImagePicker.launchCameraAsync({
        mediaTypes: ExpoImagePicker.MediaTypeOptions.Images,
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        await addImages([result.assets[0].uri]);
      }
    } catch (error) {
      if (__DEV__) console.error('Error taking photo:', error);
      showToast.error('Não foi possível tirar a foto');
    }
  }, [addImages]);

  const setAsThumbnail = useCallback((index: number) => {
    haptics.medium();
    const updated = images.map((img, i) => ({
      ...img,
      isThumbnail: i === index,
    }));
    onImagesChange(updated);
  }, [images, onImagesChange]);

  const removeImage = useCallback((index: number) => {
    haptics.medium();
    const updated = images.filter((_, i) => i !== index).map((img, i) => ({
      ...img,
      isThumbnail: i === 0 ? true : img.isThumbnail,
    }));
    if (updated.length > 0 && !updated.some((img) => img.isThumbnail)) {
      updated[0].isThumbnail = true;
    }
    onImagesChange(updated);
  }, [images, onImagesChange]);

  const moveImage = useCallback((fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= images.length) return;
    haptics.light();
    const updated = [...images];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    onImagesChange(updated);
  }, [images, onImagesChange]);

  const canAddMore = images.length < maxImages;
  const thumbnailImage = images.find((img) => img.isThumbnail);

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-semibold text-gray-900">
          Fotos ({images.length}/{maxImages})
        </Text>
        {thumbnailImage && (
          <View className="flex-row items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-full">
            <Star size={14} color="#F59E0B" fill="#F59E0B" />
            <Text className="text-xs font-medium text-amber-700">Thumb selecionada</Text>
          </View>
        )}
      </View>

      <FlatList
        data={images}
        numColumns={3}
        keyExtractor={(_, i) => String(i)}
        scrollEnabled={false}
        columnWrapperStyle={{ gap: 8 }}
        contentContainerStyle={{ gap: 8 }}
        ListFooterComponent={
          canAddMore ? (
            <TouchableOpacity
              onPress={() => setIsModalVisible(true)}
              disabled={isLoading || isProcessing}
              className="aspect-square rounded-xl border-2 border-dashed border-gray-300 items-center justify-center bg-gray-50"
              activeOpacity={0.7}
            >
              {(isLoading || isProcessing) ? (
                <ActivityIndicator size="small" color="#0E64D2" />
              ) : (
                <>
                  <Camera size={28} color="#9CA3AF" />
                  <Text className="text-xs text-gray-400 mt-1">Adicionar</Text>
                </>
              )}
            </TouchableOpacity>
          ) : null
        }
        renderItem={({ item, index }) => (
          <View className="aspect-square rounded-xl overflow-hidden bg-gray-200 relative">
            <Image
              source={{ uri: item.uri }}
              className="w-full h-full"
              resizeMode="cover"
            />

            {item.isThumbnail && (
              <View className="absolute top-1 left-1 bg-amber-400 rounded-full w-6 h-6 items-center justify-center">
                <Star size={14} color="#FFFFFF" fill="#FFFFFF" />
              </View>
            )}

            <View className="absolute top-1 right-1 flex-row gap-1">
              {index > 0 && (
                <TouchableOpacity
                  onPress={() => moveImage(index, index - 1)}
                  accessibilityRole="button"
                  accessibilityLabel={`Mover foto ${index + 1} para a esquerda`}
                  className="w-6 h-6 rounded-full bg-black/50 items-center justify-center"
                >
                  <ChevronLeft size={14} color="#FFFFFF" />
                </TouchableOpacity>
              )}
              {index < images.length - 1 && (
                <TouchableOpacity
                  onPress={() => moveImage(index, index + 1)}
                  accessibilityRole="button"
                  accessibilityLabel={`Mover foto ${index + 1} para a direita`}
                  className="w-6 h-6 rounded-full bg-black/50 items-center justify-center"
                >
                  <ChevronRight size={14} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>

            <View className="absolute bottom-1 left-1 right-1 flex-row gap-1">
              {!item.isThumbnail && (
                <TouchableOpacity
                  onPress={() => setAsThumbnail(index)}
                  className="flex-1 py-1 rounded-md bg-black/60 items-center"
                >
                  <Text className="text-[10px] font-semibold text-white">Capa</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => removeImage(index)}
                accessibilityRole="button"
                accessibilityLabel={`Remover foto ${index + 1}`}
                className="w-8 rounded-md bg-red-500/80 items-center justify-center"
              >
                <Trash2 size={12} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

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
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-lg font-semibold text-gray-900">Adicionar fotos</Text>
              <TouchableOpacity
                onPress={() => setIsModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Fechar"
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
              >
                <X size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View className="space-y-3">
              <TouchableOpacity
                onPress={pickFromGallery}
                className="flex-row items-center p-4 bg-gray-50 rounded-xl active:bg-gray-100"
              >
                <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center mr-3">
                  <ImageIcon size={20} color="#0E64D2" />
                </View>
                <View className="flex-1">
                  <Text className="font-medium text-gray-900">Galeria</Text>
                  <Text className="text-sm text-gray-500">Selecionar múltiplas fotos</Text>
                </View>
              </TouchableOpacity>

              {allowCamera && (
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
            </View>

            <TouchableOpacity
              onPress={() => setIsModalVisible(false)}
              className="mt-6 p-4 bg-gray-100 rounded-xl items-center"
            >
              <Text className="font-medium text-gray-700">Cancelar</Text>
            </TouchableOpacity>
          </Animatable.View>
        </Pressable>
      </Modal>
    </View>
  );
};

export default MultiImagePicker;
