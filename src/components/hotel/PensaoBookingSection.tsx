import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Clock, Check } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';
import { formatCurrency } from '@/utils/formatters';

export interface HourlyPrice {
  duration: number;
  price: number;
}

export interface PensaoBookingSectionProps {
  hourlyPrices: HourlyPrice[];
  selectedDuration: number | null;
  selectedTime: number | null;
  selectedDate: Date;
  onDurationChange: (duration: number | null) => void;
  onTimeChange: (time: number | null) => void;
}

// Time slots for hourly booking
const TIME_SLOTS = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, '0');
  return { value: i, label: `${hour}:00` };
});

export function PensaoBookingSection({
  hourlyPrices,
  selectedDuration,
  selectedTime,
  selectedDate,
  onDurationChange,
  onTimeChange,
}: PensaoBookingSectionProps) {
  // Get selected price for pensão
  const getSelectedPrice = () => {
    if (!selectedDuration) return null;
    return hourlyPrices.find((hp) => hp.duration === selectedDuration);
  };

  const selectedPrice = getSelectedPrice();

  // Check if pensão booking is complete
  const isPensaoBookingComplete = selectedDuration && selectedTime !== null;

  // Calculate end time for display
  const getEndTime = () => {
    if (selectedTime === null || !selectedDuration) return null;
    const endHour = (selectedTime + selectedDuration) % 24;
    return `${endHour.toString().padStart(2, '0')}:00`;
  };

  const handleDurationPress = (duration: number) => {
    const isSelected = selectedDuration === duration;
    haptics.light();
    onDurationChange(isSelected ? null : duration);
  };

  const handleTimePress = (time: number) => {
    const isSelected = selectedTime === time;
    const isPast = time < new Date().getHours() &&
      selectedDate.toDateString() === new Date().toDateString();

    if (!isPast) {
      haptics.light();
      onTimeChange(isSelected ? null : time);
    }
  };

  return (
    <Animatable.View animation="fadeInUp" delay={650} duration={500} className="mb-6">
      {/* Duration Selection */}
      <View className="mb-6">
        <View className="flex-row items-center gap-2 mb-4">
          <View className="w-8 h-8 rounded-full bg-purple-100 items-center justify-center">
            <Clock size={16} color="#8B5CF6" strokeWidth={2} />
          </View>
          <View>
            <Text className="text-lg font-semibold text-gray-900">Duração</Text>
            <Text className="text-xs text-gray-500">Escolha o período desejado</Text>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10 }}
        >
          {hourlyPrices.map((option) => {
            const isSelected = selectedDuration === option.duration;
            return (
              <Pressable
                key={option.duration}
                className={`px-5 py-4 rounded-xl border-2 min-w-[100px] items-center ${
                  isSelected
                    ? 'bg-purple-100 border-purple-500'
                    : 'bg-gray-50 border-gray-200'
                }`}
                onPress={() => handleDurationPress(option.duration)}
              >
                <Text
                  className={`text-xl font-bold ${
                    isSelected ? 'text-purple-600' : 'text-gray-700'
                  }`}
                >
                  {option.duration}h
                </Text>
                <Text
                  className={`text-sm mt-1 font-semibold ${
                    isSelected ? 'text-purple-500' : 'text-gray-500'
                  }`}
                >
                  {formatCurrency(option.price)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Time Selection */}
      <View className="mb-4">
        <View className="flex-row items-center gap-2 mb-4">
          <View className="w-8 h-8 rounded-full bg-purple-100 items-center justify-center">
            <Clock size={16} color="#8B5CF6" strokeWidth={2} />
          </View>
          <View>
            <Text className="text-lg font-semibold text-gray-900">Horário de Entrada</Text>
            <Text className="text-xs text-gray-500">Selecione quando pretende chegar</Text>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {TIME_SLOTS.map((slot) => {
            const isSelected = selectedTime === slot.value;
            const isPast = slot.value < new Date().getHours() &&
              selectedDate.toDateString() === new Date().toDateString();
            return (
              <Pressable
                key={slot.value}
                className={`px-4 py-3 rounded-xl border ${
                  isSelected
                    ? 'bg-purple-600 border-purple-600'
                    : isPast
                    ? 'bg-gray-100 border-gray-200 opacity-50'
                    : 'bg-gray-50 border-gray-200'
                }`}
                onPress={() => handleTimePress(slot.value)}
                disabled={isPast}
              >
                <Text
                  className={`text-sm font-semibold ${
                    isSelected ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  {slot.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Booking Summary */}
      {isPensaoBookingComplete && (
        <Animatable.View
          animation="fadeIn"
          className="bg-purple-50 p-4 rounded-xl border border-purple-200"
        >
          <View className="flex-row items-center gap-2 mb-2">
            <Check size={18} color="#8B5CF6" strokeWidth={2} />
            <Text className="text-sm font-semibold text-purple-700">Resumo da Reserva</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-sm text-gray-600">Entrada:</Text>
            <Text className="text-sm font-semibold text-gray-900">
              {selectedTime?.toString().padStart(2, '0')}:00
            </Text>
          </View>
          <View className="flex-row justify-between mt-1">
            <Text className="text-sm text-gray-600">Saída:</Text>
            <Text className="text-sm font-semibold text-gray-900">{getEndTime()}</Text>
          </View>
          <View className="flex-row justify-between mt-1">
            <Text className="text-sm text-gray-600">Duração:</Text>
            <Text className="text-sm font-semibold text-gray-900">{selectedDuration}h</Text>
          </View>
          <View className="h-px bg-purple-200 my-2" />
          <View className="flex-row justify-between">
            <Text className="text-sm font-semibold text-gray-900">Total:</Text>
            <Text className="text-base font-bold text-purple-600">
              {selectedPrice && formatCurrency(selectedPrice.price)}
            </Text>
          </View>
        </Animatable.View>
      )}
    </Animatable.View>
  );
}
