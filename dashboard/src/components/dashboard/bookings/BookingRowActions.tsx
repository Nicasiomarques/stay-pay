import { Button } from '@/components/ui/button';
import type { Booking, BookingStatus } from '@/types/api';
import { BOOKING_TRANSITIONS, TRANSITION_ACTION_LABELS } from './bookingMeta';

interface BookingRowActionsProps {
  booking: Booking;
  pending: boolean;
  onChangeStatus: (booking: Booking, status: BookingStatus) => void;
}

export function BookingRowActions({ booking, pending, onChangeStatus }: BookingRowActionsProps) {
  const transitions = BOOKING_TRANSITIONS[booking.status] ?? [];
  if (transitions.length === 0) {
    return <span className="text-xs text-gray-500">Sem ações</span>;
  }
  const reference = booking.confirmationCode ?? `#${booking.id}`;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {transitions.map((next) => (
        <Button
          key={next}
          size="sm"
          variant={next === 'CANCELLED' ? 'outline' : 'default'}
          className={next === 'CANCELLED' ? 'text-red-700 hover:text-red-800' : undefined}
          disabled={pending}
          aria-label={`${TRANSITION_ACTION_LABELS[next]} reserva ${reference}`}
          onClick={() => onChangeStatus(booking, next)}
        >
          {TRANSITION_ACTION_LABELS[next]}
        </Button>
      ))}
    </div>
  );
}
