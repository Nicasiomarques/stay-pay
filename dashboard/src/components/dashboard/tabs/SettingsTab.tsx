import { LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useHotel } from '@/hooks/useHotels';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/dashboard/common/PageHeader';
import { ProfileForm } from '@/components/dashboard/settings/ProfileForm';
import { formatDate } from '@/lib/format';

const ROLE_LABELS: Record<string, string> = {
  SUPERUSER: 'Superutilizador',
  HOTEL_ADMIN: 'Administrador de hotel',
  USER: 'Utilizador',
};

export function SettingsTab() {
  const { user, logout } = useAuth();
  const hotelId = user?.hotelId ?? 0;
  const { data: hotel, isLoading: hotelLoading, isError: hotelError } = useHotel(hotelId, !hotelId);

  if (!user) return null;

  const hotelText = user.role === 'SUPERUSER'
    ? 'Todos os hotéis'
    : !user.hotelId
      ? 'Nenhum hotel associado'
      : hotelLoading
        ? 'A carregar...'
        : hotelError || !hotel
          ? `Hotel #${user.hotelId}`
          : `${hotel.name} — ${hotel.location}`;

  return (
    <div className="space-y-6">
      <PageHeader title="Definições" description="A sua conta de acesso ao painel" />

      <Card>
        <CardHeader>
          <CardTitle>Conta</CardTitle>
          <CardDescription>O email, a função e o hotel são geridos por um superutilizador.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <dt className="text-gray-600">Email</dt>
              <dd className="font-medium text-gray-900 break-all">{user.email}</dd>
            </div>
            <div>
              <dt className="text-gray-600">Função</dt>
              <dd className="font-medium text-gray-900">{ROLE_LABELS[user.role] ?? user.role}</dd>
            </div>
            <div>
              <dt className="text-gray-600">Hotel</dt>
              <dd className="font-medium text-gray-900">{hotelText}</dd>
            </div>
            {user.createdAt && (
              <div>
                <dt className="text-gray-600">Membro desde</dt>
                <dd className="font-medium text-gray-900">{formatDate(user.createdAt)}</dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Perfil</CardTitle>
          <CardDescription>Nome e telefone mostrados no painel.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sessão</CardTitle>
          <CardDescription>Termina a sessão neste navegador e revoga o token de acesso.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => logout()} className="flex items-center gap-2 text-red-700 hover:text-red-800">
            <LogOut size={18} aria-hidden="true" />
            Terminar sessão
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
