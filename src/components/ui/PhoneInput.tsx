import React, { useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import PhoneNumberInput from 'react-native-phone-number-input';
import { colors } from '@theme';

interface PhoneInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onChangeFormattedText?: (text: string) => void;
  placeholder?: string;
  defaultCode?: string;
  containerStyle?: object;
}

// Bandeira do Brasil e Portugal para Angola +244
const flagEmojis: Record<string, string> = {
  AO: '🇦🇴',
  PT: '🇵🇹',
  BR: '🇧🇷',
  US: '🇺🇸',
  GB: '🇬🇧',
  ZA: '🇿🇦',
  NA: '🇳🇦',
  SZ: '🇸🇿',
};

export function PhoneInput({
  value,
  onChangeText,
  onChangeFormattedText,
  placeholder = '912 345 678',
  defaultCode = 'AO',
  containerStyle,
}: PhoneInputProps) {
  const phoneInput = useRef<PhoneNumberInput>(null);
  const [formattedValue, setFormattedValue] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(defaultCode);

  const handleCountryChange = (country: any) => {
    if (country && country.cca2) {
      setSelectedCountry(country.cca2);
    }
  };

  // Determinar o código do país baseado na seleção
  const getCountryCode = () => {
    const countryCodeMap: Record<string, string> = {
      AO: '+244',
      PT: '+351',
      BR: '+55',
      US: '+1',
      GB: '+44',
      ZA: '+27',
      NA: '+264',
      SZ: '+268',
    };
    return countryCodeMap[selectedCountry] || '+244';
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Bandeira e código do país */}
      <View style={styles.flagSection}>
        <TouchableOpacity
          style={styles.flagButton}
          onPress={() => {
            // O componente PhoneNumberInput abre o seletor automaticamente ao tocar no input
          }}
        >
          <Text style={styles.flagEmoji}>{flagEmojis[selectedCountry] || '🇦🇴'}</Text>
          <Text style={styles.countryCodeText}>{getCountryCode()}</Text>
        </TouchableOpacity>
        <View style={styles.divider} />
      </View>

      {/* Input do telefone */}
      <View style={styles.inputSection}>
        <PhoneNumberInput
          ref={phoneInput}
          defaultValue={value}
          defaultCode={defaultCode as any}
          layout="second"
          onChangeText={(text) => {
            onChangeText(text);
          }}
          onChangeFormattedText={(text) => {
            setFormattedValue(text);
            onChangeFormattedText?.(text);
          }}
          onChangeCountry={handleCountryChange}
          containerStyle={styles.phoneInputContainer}
          textContainerStyle={styles.phoneTextContainer}
          textInputStyle={styles.phoneTextInput}
          codeTextStyle={styles.phoneCodeText}
          flagButtonStyle={styles.flagButtonStyle}
          countryPickerButtonStyle={styles.countryPickerButton}
          placeholder={placeholder}
          withShadow={false}
          textInputProps={{
            placeholderTextColor: colors.gray400,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  flagSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    height: '100%',
  },
  flagButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingRight: 8,
  },
  flagEmoji: {
    fontSize: 22,
    marginRight: 4,
  },
  countryCodeText: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '600',
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: '#E5E7EB',
    marginRight: 8,
  },
  inputSection: {
    flex: 1,
    height: '100%',
  },
  phoneInputContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
  phoneTextContainer: {
    backgroundColor: 'transparent',
    paddingHorizontal: 8,
  },
  phoneTextInput: {
    fontSize: 16,
    color: '#1F2937',
    padding: 0,
  },
  phoneCodeText: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '500',
  },
  flagButtonStyle: {
    marginLeft: 0,
    marginRight: 0,
  },
  countryPickerButton: {
    paddingHorizontal: 0,
  },
});