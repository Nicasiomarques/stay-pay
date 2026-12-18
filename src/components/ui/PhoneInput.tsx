/**
 * PhoneInput
 * Angolan mobile number input: fixed +244 prefix, 9 digits starting with 9,
 * displayed as "9XX XXX XXX". Emits only the raw digits (e.g. "923456789").
 * Use `isValidAngolanPhone` / `normalizeAngolanPhone` from '@/utils/phone' to validate.
 */

import { View, Text, TextInput, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '@theme';

const MAX_DIGITS = 9;

/** "923456789" -> "923 456 789" (partial input is formatted progressively) */
export const formatAngolanPhone = (digits: string): string =>
  digits
    .replace(/\D/g, '')
    .slice(0, MAX_DIGITS)
    .replace(/^(\d{3})(\d{1,3})?(\d{1,3})?$/, (_, a, b, c) => [a, b, c].filter(Boolean).join(' '));

/** Strip formatting and any +244 / 00244 prefix the user may have pasted */
const toDigits = (text: string): string => {
  let digits = text.replace(/\D/g, '');
  if (digits.length > MAX_DIGITS && digits.startsWith('00244')) digits = digits.slice(5);
  else if (digits.length > MAX_DIGITS && digits.startsWith('244')) digits = digits.slice(3);
  return digits.slice(0, MAX_DIGITS);
};

interface PhoneInputProps {
  value: string;
  onChangeText: (digits: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  editable?: boolean;
  containerStyle?: ViewStyle;
  onSubmitEditing?: () => void;
}

export function PhoneInput({
  value,
  onChangeText,
  label = 'Telemóvel',
  placeholder = '9XX XXX XXX',
  error,
  editable = true,
  containerStyle,
  onSubmitEditing,
}: PhoneInputProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
        </Text>
      ) : null}

      <View style={[styles.field, error ? styles.fieldError : styles.fieldNormal, !editable && styles.fieldDisabled]}>
        <View style={styles.prefix} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.prefixText}>🇦🇴 +244</Text>
        </View>
        <TextInput
          style={styles.input}
          value={formatAngolanPhone(value)}
          onChangeText={(text) => onChangeText(toDigits(text))}
          placeholder={placeholder}
          placeholderTextColor={colors.gray400}
          keyboardType="phone-pad"
          inputMode="tel"
          textContentType="telephoneNumber"
          autoComplete="tel"
          maxLength={MAX_DIGITS + 2}
          editable={editable}
          returnKeyType="done"
          onSubmitEditing={onSubmitEditing}
          accessibilityLabel={`${label || 'Telemóvel'}, indicativo +244`}
          accessibilityHint="Número angolano com 9 dígitos, começa por 9"
          accessibilityState={{ disabled: !editable }}
          aria-invalid={!!error}
        />
      </View>

      {error ? (
        <Text style={styles.errorText} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#171717', marginBottom: 8 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  fieldNormal: { borderColor: '#E5E5E5' },
  fieldError: { borderColor: '#EF4444' },
  fieldDisabled: { opacity: 0.6 },
  prefix: {
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRightWidth: 1,
    borderRightColor: '#E5E5E5',
  },
  prefixText: { fontSize: 16, fontWeight: '600', color: '#262626' },
  input: { flex: 1, height: '100%', paddingHorizontal: 12, fontSize: 16, color: '#171717' },
  errorText: { fontSize: 12, color: '#DC2626', marginTop: 4, marginLeft: 4 },
});
