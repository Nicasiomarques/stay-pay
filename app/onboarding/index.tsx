/**
 * OnboardingScreen
 * Orquestrador do fluxo de onboarding multi-step
 */

import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, ArrowLeft } from 'lucide-react-native';
import { useOnboarding } from '@/contexts';
import {
  StepIndicator,
  StepRegister,
  StepWelcome,
  StepTravelStyle,
  StepBudget,
  StepAmenities,
} from '@/components/onboarding';
import { useRegister, useUpdateProfile } from '@/hooks/queries';
import { useAuthCheck } from '@/components/ui';
import { haptics } from '@/utils/haptics';
import { isValidAngolanPhone, normalizeAngolanPhone } from '@/utils/phone';

export default function OnboardingScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const {
    state,
    registrationData,
    goToStep,
    nextStep,
    previousStep,
    canGoBack: contextCanGoBack,
    currentStepIndex,
    totalSteps,
    completeOnboarding,
    skipOnboarding,
  } = useOnboarding();

  const registerMutation = useRegister({
    onSuccess: async () => {
      // Após registro, completar o onboarding com as preferências
      await completeOnboarding();
      router.replace('/(tabs)');
    },
    onError: () => {
      setIsLoading(false);
    },
  });

  // Users reach onboarding right after login/registration, so the "register" step
  // must be skipped for them (it would try to create the account a second time).
  const isAuthenticated = useAuthCheck();
  const updateProfile = useUpdateProfile({ onError: () => {} });
  useEffect(() => {
    if (isAuthenticated && state.currentStep === 'register') goToStep('welcome');
  }, [isAuthenticated, state.currentStep, goToStep]);
  const stepOffset = isAuthenticated ? 1 : 0;
  const canGoBack = contextCanGoBack && currentStepIndex > stepOffset;

  // Verifica se pode avançar com base no step atual
  const canContinue = () => {
    switch (state.currentStep) {
      case 'register':
        return (
          registrationData.name.trim().length >= 2 &&
          /\S+@\S+\.\S+/.test(registrationData.email) &&
          registrationData.password.length >= 8
        );
      case 'welcome':
        return isValidAngolanPhone(state.preferences.phoneNumber);
      case 'travelStyle':
        return state.preferences.travelStyle !== null;
      case 'budget':
        return state.preferences.budgetRange !== null;
      case 'amenities':
        return state.preferences.priorityAmenities.length > 0;
      default:
        return true;
    }
  };

  const handleContinue = async () => {
    if (!canContinue() || isLoading) return;

    haptics.medium();

    // Se é o último step (amenities), enviar dados de registro + preferências
    if (currentStepIndex === totalSteps - 1) {
      setIsLoading(true);
      if (isAuthenticated) {
        // Account already exists: save the phone (best effort) and the preferences
        const phone = normalizeAngolanPhone(state.preferences.phoneNumber);
        if (phone) await updateProfile.mutateAsync({ phone }).catch(() => undefined);
        await completeOnboarding();
        router.replace('/(tabs)');
        return;
      }
      try {
        await registerMutation.mutateAsync({
          name: registrationData.name,
          email: registrationData.email,
          password: registrationData.password,
          phone: normalizeAngolanPhone(state.preferences.phoneNumber) ?? undefined,
        });
      } catch {
        // Erro já mostrado pelo hook useRegister (toast com a mensagem real)
        setIsLoading(false);
      }
    } else {
      nextStep();
    }
  };

  const handleBack = () => {
    if (canGoBack) {
      haptics.light();
      previousStep();
    }
  };

  const handleSkip = async () => {
    haptics.light();
    await skipOnboarding();
    router.replace('/(tabs)');
  };

  // Renderiza o step atual
  const renderCurrentStep = () => {
    switch (state.currentStep) {
      case 'register':
        return <StepRegister />;
      case 'welcome':
        return <StepWelcome />;
      case 'travelStyle':
        return <StepTravelStyle />;
      case 'budget':
        return <StepBudget />;
      case 'amenities':
        return <StepAmenities />;
      default:
        return <StepRegister />;
    }
  };

  // Texto do botão baseado no step
  const getButtonText = () => {
    if (currentStepIndex === totalSteps - 1) {
      return 'Finalizar';
    }
    return 'Continuar';
  };

  const showContinueEnabled = canContinue() && !isLoading;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 px-6 pt-[60px] pb-10 justify-between">
          {/* Conteúdo do Step */}
          <View key={state.currentStep}>{renderCurrentStep()}</View>

          {/* Navegação inferior */}
          <View className="flex-row items-center justify-between w-full mt-6">
            {/* Botão Voltar / Pular */}
            {canGoBack ? (
              <TouchableOpacity
                onPress={handleBack}
                activeOpacity={0.7}
                className="flex-row items-center min-h-[44px] pr-3"
                accessibilityRole="button"
                accessibilityLabel="Passo anterior"
              >
                <ArrowLeft size={18} color="#737373" strokeWidth={2} />
                <Text className="text-base font-medium text-gray-500 ml-1">
                  Voltar
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={handleSkip}
                activeOpacity={0.7}
                className="min-h-[44px] justify-center pr-3"
                accessibilityRole="button"
                accessibilityLabel="Saltar personalização"
              >
                <Text className="text-base font-medium text-gray-500">
                  Saltar
                </Text>
              </TouchableOpacity>
            )}

            {/* Indicador de Progresso */}
            <StepIndicator
              currentStep={currentStepIndex - stepOffset}
              totalSteps={totalSteps - stepOffset}
            />

            {/* Botão Continuar */}
            <View>
              <TouchableOpacity
                onPress={handleContinue}
                disabled={!showContinueEnabled}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={getButtonText()}
                accessibilityState={{ disabled: !showContinueEnabled, busy: isLoading }}
                className={`w-14 h-14 rounded-full items-center justify-center ${
                  showContinueEnabled ? 'bg-secondary' : 'bg-gray-300'
                }`}
                style={
                  showContinueEnabled
                    ? {
                        shadowColor: '#10B981',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 8,
                        elevation: 5,
                      }
                    : {
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.1,
                        shadowRadius: 8,
                        elevation: 5,
                      }
                }
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <ArrowRight size={24} color="#FFFFFF" strokeWidth={2.5} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
