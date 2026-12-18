import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react-native';
import { useBooking } from '@/contexts';
import { Button, ScreenHeader } from '@/components/ui';
import { GuestCounterRow } from '@/components/booking';
import { formatNightCount } from '@/utils';
import { haptics } from '@/utils/haptics';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export default function CalendarScreen() {
  const router = useRouter();
  const { booking, setDates, setGuests } = useBooking();
  const [checkIn, setCheckIn] = useState<Date | null>(booking.checkIn);
  const [checkOut, setCheckOut] = useState<Date | null>(booking.checkOut);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [adults, setAdults] = useState(booking.guests.adults);
  const [children, setChildren] = useState(booking.guests.children);

  const today = new Date();
  const isCurrentMonth =
    currentMonth.getFullYear() === today.getFullYear() && currentMonth.getMonth() === today.getMonth();

  const handlePrevMonth = () => {
    if (isCurrentMonth) return;
    haptics.light();
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentMonth(newDate);
  };

  const handleNextMonth = () => {
    haptics.light();
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentMonth(newDate);
  };

  const handleDateSelect = (date: Date) => {
    haptics.light();
    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(date);
      setCheckOut(null);
    } else if (checkIn && !checkOut) {
      if (date > checkIn) {
        setCheckOut(date);
      } else {
        setCheckIn(date);
        setCheckOut(null);
      }
    }
  };

  const isCheckIn = (date: Date) => {
    return checkIn?.toDateString() === date.toDateString();
  };

  const isCheckOut = (date: Date) => {
    return checkOut?.toDateString() === date.toDateString();
  };

  const isInRange = (date: Date) => {
    if (!checkIn || !checkOut) return false;
    const dateTime = date.getTime();
    return dateTime > checkIn.getTime() && dateTime < checkOut.getTime();
  };

  const isPastDate = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const getNights = () => {
    if (!checkIn || !checkOut) return 0;
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Escolher';
    return date.toLocaleDateString('pt-PT', {
      month: 'short',
      day: 'numeric',
    });
  };

  const handleContinue = () => {
    haptics.medium();
    if (checkIn && checkOut) {
      setDates(checkIn, checkOut);
      setGuests({ adults, children });
      router.push('/booking-review');
    }
  };

  const getTotalGuests = () => adults + children;

  // Generate calendar days for current month
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: (Date | null)[] = [];

    // Add empty slots for days before first day of month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  }, [currentMonth]);

  const nights = getNights();

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScreenHeader title="Datas e hóspedes" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        {/* Date Summary */}
        <View className="flex-row items-center px-5 py-6 gap-4">
          {[
            { label: 'Check-in', date: checkIn },
            { label: 'Check-out', date: checkOut },
          ].map(({ label, date }, i) => (
            <View key={label} className="flex-1 flex-row items-center gap-4">
              {i === 1 && <View className="w-6 h-0.5 bg-gray-200 rounded-sm" />}
              <View className="flex-1 bg-gray-100 rounded-xl p-4 items-center" accessible accessibilityLabel={`${label}: ${date ? date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }) : 'por escolher'}`}>
                <Text className="text-xs font-medium text-gray-500 mb-1">{label}</Text>
                <Text className={`text-base font-semibold ${date ? 'text-gray-900' : 'text-gray-500'}`}>
                  {formatDate(date)}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Month Navigator */}
        <View className="flex-row items-center justify-between px-5 py-4">
          <Pressable
            onPress={handlePrevMonth}
            disabled={isCurrentMonth}
            className={`w-11 h-11 items-center justify-center bg-gray-100 rounded-xl ${isCurrentMonth ? 'opacity-40' : ''}`}
            accessibilityRole="button"
            accessibilityLabel="Mês anterior"
            accessibilityState={{ disabled: isCurrentMonth }}
          >
            <ChevronLeft size={24} color="#171717" strokeWidth={2} />
          </Pressable>

          <Text className="text-lg font-semibold text-gray-900" accessibilityRole="header" accessibilityLiveRegion="polite">
            {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </Text>

          <Pressable
            onPress={handleNextMonth}
            className="w-11 h-11 items-center justify-center bg-gray-100 rounded-xl"
            accessibilityRole="button"
            accessibilityLabel="Mês seguinte"
          >
            <ChevronRight size={24} color="#171717" strokeWidth={2} />
          </Pressable>
        </View>

        {/* Weekday Headers */}
        <View className="flex-row px-4 pb-2" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {WEEKDAYS.map((day) => (
            <Text key={day} className="flex-1 text-center text-xs font-semibold text-gray-500 uppercase">
              {day}
            </Text>
          ))}
        </View>

        {/* Calendar Grid */}
        <View className="flex-row flex-wrap px-3">
          {calendarDays.map((date, index) => {
            if (!date) {
              return <View key={`empty-${index}`} className="w-[14.28%] aspect-square my-0.5" />;
            }

            const isPast = isPastDate(date);
            const isStart = isCheckIn(date);
            const isEnd = isCheckOut(date);
            const isBetween = isInRange(date);
            const longLabel = date.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });

            return (
              <Pressable
                key={date.toISOString()}
                className={`w-[14.28%] aspect-square items-center justify-center my-0.5 ${
                  isBetween ? 'bg-primary/10' : ''
                } ${isStart || isEnd ? 'bg-primary rounded-xl' : ''}`}
                onPress={() => !isPast && handleDateSelect(date)}
                disabled={isPast}
                accessibilityRole="button"
                accessibilityLabel={`${longLabel}${isStart ? ', check-in' : ''}${isEnd ? ', check-out' : ''}`}
                accessibilityState={{ disabled: isPast, selected: isStart || isEnd }}
              >
                <Text
                  className={`text-base font-medium ${isPast ? 'text-gray-300' : 'text-gray-900'} ${
                    isStart || isEnd ? 'text-white font-semibold' : ''
                  }`}
                >
                  {date.getDate()}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Nights Info */}
        {checkIn && checkOut && (
          <View className="items-center py-5">
            <Text className="text-sm font-semibold text-primary" accessibilityLiveRegion="polite">
              {formatNightCount(nights)}
            </Text>
          </View>
        )}

        {/* Guests Section */}
        <View className="mx-5 mt-4 mb-6 bg-gray-50 rounded-2xl p-5">
          <View className="flex-row items-center mb-2">
            <Users size={20} color="#171717" strokeWidth={2} />
            <Text className="text-base font-semibold text-gray-900 ml-2" accessibilityRole="header">
              Hóspedes
            </Text>
            <Text className="text-sm text-gray-500 ml-auto">
              {getTotalGuests()} {getTotalGuests() === 1 ? 'hóspede' : 'hóspedes'}
            </Text>
          </View>
          <GuestCounterRow label="Adultos" hint="13 anos ou mais" value={adults} min={1} max={10} onChange={setAdults} divider />
          <GuestCounterRow label="Crianças" hint="2 a 12 anos" value={children} min={0} max={6} onChange={setChildren} />
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View className="absolute bottom-0 left-0 right-0 p-5 pb-8 bg-white border-t border-gray-200">
        <Button size="lg" fullWidth onPress={handleContinue} disabled={!checkIn || !checkOut}>
          {checkIn && checkOut ? `Continuar · ${formatNightCount(nights)}` : 'Escolha as datas'}
        </Button>
      </View>
    </SafeAreaView>
  );
}
