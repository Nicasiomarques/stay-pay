/**
 * StepRegister
 * Tela de cadastro com design inspirado no Airbnb e Booking.com
 * - Banner hero no topo com gradiente
 * - Formulário flutuante com cantos arredondados
 * - Inputs estilo Airbnb com sombras suaves
 * - Botão robusto com shadow
 * - Divider "ou" com login social
 * - Link claro para login
 * - ScrollView para telas menores
 * - PhoneInput com bandeira de Angola
 */

import { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, Dimensions } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useRouter } from 'expo-router';
import { Mail, Lock, User, Eye, EyeOff, Building2 } from 'lucide-react-native';
import { Input } from '@/components/ui/input';
import { PhoneInput } from '@/components/ui/PhoneInput';
import { useOnboarding } from '@/contexts';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export function StepRegister() {
  const router = useRouter();
  const { registrationData, setRegistrationData, setPhoneNumber } = useOnboarding();

  const [showPassword, setShowPassword] = useState(false);
  const [phoneValue, setPhoneValue] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
  }>({});

  // Validar todos os campos
  const validateForm = useCallback(() => {
    const newErrors: typeof errors = {};
    let isValid = true;

    // Validar nome
    if (!registrationData.name.trim()) {
      newErrors.name = 'Precisamos saber seu nome';
      isValid = false;
    } else if (registrationData.name.trim().length < 2) {
      newErrors.name = 'Nome muito curto';
      isValid = false;
    }

    // Validar email
    if (!registrationData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(registrationData.email)) {
      newErrors.email = 'Parece que esse email não é válido';
      isValid = false;
    }

    // Validar telefone
    if (!phoneValue.trim()) {
      newErrors.phone = 'Telefone é obrigatório';
      isValid = false;
    }

    // Validar senha
    if (!registrationData.password) {
      newErrors.password = 'Senha é obrigatória';
      isValid = false;
    } else if (registrationData.password.length < 6) {
      newErrors.password = 'Senha precisa de pelo menos 6 caracteres';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  }, [registrationData, phoneValue]);

  // Verificar se pode continuar
  const canContinue = useCallback(() => {
    return (
      registrationData.name.trim().length >= 2 &&
      /\S+@\S+\.\S+/.test(registrationData.email) &&
      phoneValue.trim() &&
      registrationData.password.length >= 6
    );
  }, [registrationData, phoneValue]);

  // Handlers de mudança
  const handleNameChange = (text: string) => {
    setRegistrationData({ name: text });
    if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
  };

  const handleEmailChange = (text: string) => {
    setRegistrationData({ email: text.toLowerCase() });
    if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
  };

  const handlePhoneChange = (text: string) => {
    setPhoneValue(text);
    setPhoneNumber(text, '+244'); // Angola code
    if (errors.phone) setErrors(prev => ({ ...prev, phone: undefined }));
  };

  const handlePasswordChange = (text: string) => {
    setRegistrationData({ password: text });
    if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
  };

  // Handler do botão Continuar
  const handleContinue = () => {
    if (validateForm()) {
      router.push('auth');
    }
  };

  const handleLoginPress = () => {
    router.push('auth');
  };

  const handleGooglePress = () => {
    // TODO: Implementar login com Google
    console.log('Login com Google');
  };

  const handleApplePress = () => {
    // TODO: Implementar login com Apple
    console.log('Login com Apple');
  };

  // Verificar se a tela é pequena para ajustar layout
  const isSmallScreen = SCREEN_HEIGHT < 700;

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* === BANNER HERO === */}
        <Animatable.View
          animation="fadeInDown"
          duration={600}
          style={[styles.banner, isSmallScreen && styles.bannerSmall]}
        >
          <View style={styles.bannerIconContainer}>
            <Building2 size={56} color="#FFFFFF" strokeWidth={1.5} />
          </View>
          <Text className="text-white/90 text-lg font-medium mt-2">
            Encontre o hotel perfeito
          </Text>
        </Animatable.View>

        {/* === FORMULÁRIO FLUTUANTE COM SCROLL === */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            isSmallScreen && styles.scrollContentSmall,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={true}
        >
          {/* Card do formulário */}
          <View style={styles.formCard}>
            {/* === TÍTULO === */}
            <Animatable.View animation="fadeInUp" delay={100} duration={400}>
              <Text style={styles.title}>
                Bem-vindo ao StayGo
              </Text>
              <Text style={styles.subtitle}>
                Encontre e reserve hotéis incríveis
              </Text>
            </Animatable.View>

            {/* === CAMPOS DO FORMULÁRIO === */}
            <Animatable.View animation="fadeInUp" delay={200} duration={400}>
              {/* Nome completo */}
              <View style={styles.inputWrapper}>
                <Input
                  placeholder="Nome completo"
                  value={registrationData.name}
                  onChangeText={handleNameChange}
                  autoCapitalize="words"
                  autoCorrect={false}
                  error={errors.name}
                  leftIcon={
                    <User size={20} color={errors.name ? '#EF4444' : '#6B7280'} strokeWidth={2} />
                  }
                  containerStyle={styles.inputContainer}
                />
              </View>

              {/* Email */}
              <View style={styles.inputWrapper}>
                <Input
                  placeholder="seu@email.com"
                  value={registrationData.email}
                  onChangeText={handleEmailChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={errors.email}
                  leftIcon={
                    <Mail size={20} color={errors.email ? '#EF4444' : '#6B7280'} strokeWidth={2} />
                  }
                  containerStyle={styles.inputContainer}
                />
              </View>

              {/* Telefone COM BANDEIRA */}
              <View style={styles.inputWrapper}>
                <PhoneInput
                  value={phoneValue}
                  onChangeText={handlePhoneChange}
                  placeholder="912 345 678"
                  defaultCode="AO"
                  containerStyle={styles.inputContainer}
                />
                {errors.phone && (
                  <Text style={styles.errorText}>{errors.phone}</Text>
                )}
              </View>

              {/* Senha */}
              <View style={[styles.inputWrapper, styles.passwordWrapper]}>
                <Input
                  placeholder="Crie uma senha"
                  value={registrationData.password}
                  onChangeText={handlePasswordChange}
                  secureTextEntry={!showPassword}
                  error={errors.password}
                  leftIcon={
                    <Lock size={20} color={errors.password ? '#EF4444' : '#6B7280'} strokeWidth={2} />
                  }
                  rightIcon={
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeButton}
                    >
                      {showPassword ? (
                        <EyeOff size={20} color="#6B7280" strokeWidth={2} />
                      ) : (
                        <Eye size={20} color="#6B7280" strokeWidth={2} />
                      )}
                    </TouchableOpacity>
                  }
                  containerStyle={styles.inputContainer}
                />
                {!errors.password && (
                  <Text style={styles.helperText}>
                    Mínimo 6 caracteres
                  </Text>
                )}
              </View>
            </Animatable.View>

            {/* === BOTÃO CRIAR CONTA === */}
            <Animatable.View
              animation="fadeInUp"
              delay={300}
              duration={400}
              style={styles.buttonWrapper}
            >
              <TouchableOpacity
                onPress={handleContinue}
                disabled={!canContinue()}
                activeOpacity={0.85}
                style={[
                  styles.createButton,
                  canContinue() ? styles.createButtonActive : styles.createButtonDisabled,
                ]}
              >
                <Text style={[
                  styles.createButtonText,
                  canContinue() ? styles.createButtonTextActive : styles.createButtonTextDisabled,
                ]}>
                  Criar conta
                </Text>
              </TouchableOpacity>
            </Animatable.View>

            {/* === DIVIDER === */}
            <Animatable.View animation="fadeInUp" delay={350} duration={400}>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>ou</Text>
                <View style={styles.dividerLine} />
              </View>
            </Animatable.View>

            {/* === BOTÕES SOCIAIS === */}
            <Animatable.View animation="fadeInUp" delay={400} duration={400}>
              <View style={styles.socialButtons}>
                {/* Google */}
                <TouchableOpacity
                  onPress={handleGooglePress}
                  activeOpacity={0.7}
                  style={styles.socialButton}
                >
                  <View style={styles.socialButtonContent}>
                    <View style={styles.googleIcon}>
                      <Text style={styles.googleIconText}>G</Text>
                    </View>
                    <Text style={styles.socialButtonText}>Google</Text>
                  </View>
                </TouchableOpacity>

                {/* Apple */}
                <TouchableOpacity
                  onPress={handleApplePress}
                  activeOpacity={0.7}
                  style={styles.socialButton}
                >
                  <View style={styles.socialButtonContent}>
                    <View style={styles.appleIcon}>
                      <Text style={styles.appleIconText}></Text>
                    </View>
                    <Text style={styles.socialButtonText}>Apple</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </Animatable.View>

            {/* === LINK PARA LOGIN === */}
            <Animatable.View
              animation="fadeIn"
              delay={450}
              duration={400}
              style={styles.loginLink}
            >
              <Text style={styles.loginLinkText}>
                Já tem conta?{' '}
              </Text>
              <TouchableOpacity onPress={handleLoginPress}>
                <Text style={styles.loginLinkHighlight}>
                  Entre
                </Text>
              </TouchableOpacity>
            </Animatable.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  banner: {
    height: 200,
    backgroundColor: '#0E64D2',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  bannerSmall: {
    height: 160,
  },
  bannerIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  scrollContentSmall: {
    paddingBottom: 16,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    marginTop: -24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  inputWrapper: {
    marginBottom: 16,
  },
  passwordWrapper: {
    marginBottom: 24,
  },
  inputContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1F2937',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
    marginLeft: 4,
  },
  helperText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
    marginLeft: 4,
  },
  eyeButton: {
    padding: 4,
  },
  buttonWrapper: {
    marginBottom: 24,
  },
  createButton: {
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  createButtonActive: {
    backgroundColor: '#0E64D2',
    shadowColor: '#0E64D2',
    shadowOpacity: 0.3,
  },
  createButtonDisabled: {
    backgroundColor: '#E5E7EB',
  },
  createButtonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  createButtonTextActive: {
    color: '#FFFFFF',
  },
  createButtonTextDisabled: {
    color: '#9CA3AF',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '500',
  },
  socialButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  socialButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 28,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  socialButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  googleIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleIconText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3B82F6',
  },
  appleIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appleIconText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  socialButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 16,
  },
  loginLinkText: {
    color: '#6B7280',
    fontSize: 14,
  },
  loginLinkHighlight: {
    color: '#0E64D2',
    fontWeight: '600',
    fontSize: 14,
  },
});