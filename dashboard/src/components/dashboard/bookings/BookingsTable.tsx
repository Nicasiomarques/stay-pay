import { Card } from '@/components/ui/card';
import { TablePagination } from '@/components/ui/table-skeleton';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Booking, BookingStatus } from '@/types/api';
import { BookingStatusBadge, PaymentStatusBadge } from './StatusBadge';
import { BookingRowActions } from './BookingRowActions';
import { paymentMethodLabel } from './bookingMeta';

interface BookingsTableProps {
  bookings: Booking[];
  totalCount: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showHotel: boolean;
  pendingId: number | null;
  onChangeStatus: (booking: Booking, status: BookingStatus) => void;
}

const th = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600';
const td = 'px-4 py-3 align-top text-sm text-gray-700';

export function BookingsTable({
  bookings,
  totalCount,
  page,
  totalPages,
  onPageChange,
  showHotel,
  pendingId,
  onChangeStatus,
}: BookingsTableProps) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px]">
          <caption className="sr-only">Lista de reservas ({totalCount})</caption>
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th scope="col" className={th}>Código</th>
              <th scope="col" className={th}>Hóspede</th>
              {showHotel && <th scope="col" className={th}>Hotel</th>}
              <th scope="col" className={th}>Quarto</th>
              <th scope="col" className={th}>Datas</th>
              <th scope="col" className={`${th} text-right`}>Hósp.</th>
              <th scope="col" className={`${th} text-right`}>Total</th>
              <th scope="col" className={th}>Estado</th>
              <th scope="col" className={th}>Pagamento</th>
              <th scope="col" className={`${th} text-right`}>Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bookings.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className={`${td} font-mono text-xs text-gray-900`}>
                  {b.confirmationCode ?? <span className="text-gray-500">#{b.id}</span>}
                </td>
                <td className={td}>
                  <p className="font-medium text-gray-900">{b.guestName ?? b.user?.name ?? '—'}</p>
                  <p className="text-xs text-gray-500">{b.guestEmail ?? b.user?.email ?? ''}</p>
                </td>
                {showHotel && <td className={td}>{b.hotel?.name ?? `Hotel #${b.hotelId}`}</td>}
                <td className={td}>{b.room?.type ?? '—'}</td>
                <td className={`${td} whitespace-nowrap`}>
                  {formatDate(b.checkIn)}
                  <span className="text-gray-400" aria-hidden="true"> → </span>
                  <span className="sr-only"> até </span>
                  {formatDate(b.checkOut)}
                </td>
                <td className={`${td} text-right tabular-nums`}>{b.guests}</td>
                <td className={`${td} text-right tabular-nums whitespace-nowrap font-medium text-gray-900`}>
                  {formatCurrency(b.totalPrice)}
                </td>
                <td className={td}><BookingStatusBadge status={b.status} /></td>
                <td className={td}>
                  <PaymentStatusBadge status={b.paymentStatus} />
                  <p className="text-xs text-gray-500 mt-1">{paymentMethodLabel(b.paymentMethod)}</p>
                </td>
                <td className={`${td} text-right`}>
                  <BookingRowActions booking={b} pending={pendingId === b.id} onChangeStatus={onChangeStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} />
    </Card>
  );
}
