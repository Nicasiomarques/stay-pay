/**
 * FilterBottomSheet Component
 * Mobile / tablet filter sheet. The form itself is FilterPanel (shared with the desktop sidebar).
 *
 * Layout uses inline styles on Animated.View: NativeWind ignored the className there, so on web
 * the sheet had no background, position or backdrop and the results showed through it.
 */

import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  Animated,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';
import { FilterState, DEFAULT_FILTERS } from '@/types/filters';
import { Button } from '@/components/ui/button';
import { FilterPanel } from './FilterPanel';

interface FilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  initialFilters?: Partial<FilterState>;
  onApplyFilters: (filters: FilterState) => void;
  resultsCount?: number;
}

const SHEET_MAX_WIDTH = 640;

export function FilterBottomSheet({ visible, onClose, initialFilters, onApplyFilters }: FilterBottomSheetProps) {
  const { height: windowHeight, width: windowWidth } = useWindowDimensions();
  const [filters, setFilters] = useState<FilterState>({ ...DEFAULT_FILTERS, ...initialFilters });
  const [slideAnim] = useState(() => new Animated.Value(windowHeight));
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [showContent, setShowContent] = useState(false);

  // Mount on open and start from the filters currently applied (adjusted during render);
  // unmounted again once the hide animation finishes.
  if (visible && !showContent) {
    setShowContent(true);
    setFilters({ ...DEFAULT_FILTERS, ...initialFilters });
  }

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 65, friction: 11, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: windowHeight, duration: 250, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(() => setShowContent(false));
    }
  }, [visible, slideAnim, fadeAnim, windowHeight]);

  const handleApply = () => {
    haptics.medium();
    onApplyFilters(filters);
    onClose();
  };

  const handleClearAll = () => {
    haptics.light();
    // Keep the Hotéis / Por hora choice; reset everything else
    setFilters({ ...DEFAULT_FILTERS, propertyTypes: filters.propertyTypes.includes('pensao') ? ['pensao'] : [] });
  };

  const handleClose = () => {
    haptics.light();
    onClose();
  };

  if (!showContent) return null;

  const sheetWidth = Math.min(windowWidth, SHEET_MAX_WIDTH);

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={handleClose}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: fadeAnim }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar filtros"
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          {
            height: Math.round(windowHeight * 0.85),
            width: sheetWidth,
            left: (windowWidth - sheetWidth) / 2,
            transform: [{ translateY: slideAnim }],
          },
        ]}
        accessibilityViewIsModal
        aria-modal
      >
        <SafeAreaView className="flex-1" edges={['bottom']}>
          <View className="flex-row items-center justify-between px-3 py-2 border-b border-gray-200">
            <TouchableOpacity
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Fechar filtros"
              className="w-11 h-11 items-center justify-center"
              activeOpacity={0.7}
            >
              <X size={24} color="#171717" strokeWidth={2} />
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-gray-900" accessibilityRole="header">
              Filtros
            </Text>
            <View className="w-11" />
          </View>

          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 24 }}
            keyboardShouldPersistTaps="handled"
          >
            <FilterPanel filters={filters} onChange={setFilters} />
          </ScrollView>

          <View className="flex-row items-center gap-3 px-5 py-4 border-t border-gray-200 bg-white">
            <View className="flex-1">
              <Button variant="outline" size="lg" fullWidth onPress={handleClearAll}>
                Limpar tudo
              </Button>
            </View>
            <View className="flex-1">
              <Button size="lg" fullWidth onPress={handleApply}>
                Aplicar filtros
              </Button>
            </View>
          </View>
        </SafeAreaView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  sheet: {
    position: 'absolute',
    bottom: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
});
