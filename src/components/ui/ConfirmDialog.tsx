/**
 * ConfirmDialog
 * Cross-platform confirmation dialog (works on iOS, Android and web, unlike
 * Alert.alert with buttons, which is a no-op on react-native-web).
 *
 * Usage:
 *   const [open, setOpen] = useState(false);
 *   <ConfirmDialog visible={open} title="Sair" message="..." destructive
 *     confirmLabel="Sair" onConfirm={doIt} onCancel={() => setOpen(false)} loading={isPending} />
 */

import type { ReactNode } from 'react';
import { Modal, View, Text, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  /** Pass null to render a single-button (acknowledge) dialog */
  cancelLabel?: string | null;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
  /** Extra content between the message and the buttons (e.g. an optional text field) */
  children?: ReactNode;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  const dismiss = () => {
    if (!loading) (onCancel ?? onConfirm)();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={dismiss}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        className="flex-1 items-center justify-center px-6"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          className="absolute inset-0 bg-black/50"
          onPress={dismiss}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          importantForAccessibility="no"
        />
        <View
          className="w-full max-w-sm bg-white rounded-2xl p-6"
          accessibilityViewIsModal
          accessibilityRole="alert"
          aria-modal
        >
          <Text className="text-lg font-semibold text-gray-900 mb-2" accessibilityRole="header">
            {title}
          </Text>
          {message ? <Text className="text-base text-gray-600 leading-6 mb-6">{message}</Text> : <View className="h-4" />}
          {children ? <View className="mb-6 -mt-2">{children}</View> : null}

          <View className="flex-row gap-3">
            {cancelLabel !== null && (
              <Pressable
                onPress={dismiss}
                disabled={loading}
                className="flex-1 h-12 rounded-xl items-center justify-center bg-gray-100"
                accessibilityRole="button"
                accessibilityState={{ disabled: loading }}
              >
                <Text className="text-base font-semibold text-gray-900">{cancelLabel}</Text>
              </Pressable>
            )}
            <Pressable
              onPress={onConfirm}
              disabled={loading}
              className={`flex-1 h-12 rounded-xl items-center justify-center ${
                destructive ? 'bg-red-600' : 'bg-primary'
              } ${loading ? 'opacity-70' : ''}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: loading, busy: loading }}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text className="text-base font-semibold text-white">{confirmLabel}</Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
