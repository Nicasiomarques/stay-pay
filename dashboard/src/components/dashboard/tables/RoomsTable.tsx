import { Room } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Pencil, Trash2, Eye, Users } from 'lucide-react';
import { formatCurrency } from '@/lib/format';

interface RoomsTableProps {
  rooms: Room[];
  onEdit: (room: Room) => void;
  onDelete: (room: Room) => void;
  onView: (room: Room) => void;
}

export function RoomsTable({ rooms, onEdit, onDelete, onView }: RoomsTableProps) {
  if (rooms.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">Ainda não há quartos registados.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {rooms.map((room) => (
        <Card key={room.id} className="hover:shadow-md transition-shadow">
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-gray-900">{room.type}</h3>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {room.capacity} hóspedes
                </span>
                <span className="text-green-600 font-medium">
                  {formatCurrency(room.price)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onView(room)}
                aria-label={`Ver quarto ${room.type}`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(room)}
                aria-label={`Editar quarto ${room.type}`}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(room)}
                aria-label={`Remover quarto ${room.type}`}
              >
                <Trash2 className="h-4 w-4 text-red-600" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}