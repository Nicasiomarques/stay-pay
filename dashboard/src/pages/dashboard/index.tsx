import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { TopHeader } from '@/components/dashboard/TopHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { useDashboardStats, useRecentBookings } from '@/hooks/useDashboard';
import { useStaff, useCreateStaff, useUpdateStaff, useDeleteStaff } from '@/hooks/useStaff';
import { useHotels, useHotel, useCreateHotel, useUpdateHotel, useDeleteHotel } from '@/hooks/useHotels';
import { useRooms, useCreateRoom, useUpdateRoom, useDeleteRoom } from '@/hooks/useRooms';
import { StaffTable } from '@/components/dashboard/tables/StaffTable';
import { HotelsTable } from '@/components/dashboard/tables/HotelsTable';
import { RoomsTable } from '@/components/dashboard/tables/RoomsTable';
import { StaffForm } from '@/components/dashboard/forms/StaffForm';
import { HotelModal } from '@/components/dashboard/modals/HotelModal';
import { RoomModal } from '@/components/dashboard/modals/RoomModal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { DollarSign, Calendar, TrendingUp, Users } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import type { Staff, CreateStaffDto, Hotel, Room } from '@/types/api';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();
  const activeTab = (router.query.tab as string) || 'overview';

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      // Check if there's a token but failed to fetch user info
      const hasToken = typeof window !== 'undefined' && localStorage.getItem('access_token');
      if (hasToken) {
        // Has token but couldn't validate - show message
        console.warn('Token existe mas não foi possível validar a sessão. Faz login novamente.');
      }
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-lg">A verificar sessão...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'hotels':
        return <HotelsTab />;
      case 'rooms':
        return <RoomsTab />;
      case 'bookings':
        return <BookingsTab />;
      case 'staff':
        return <StaffTab />;
      case 'analytics':
        return <AnalyticsTab />;
      case 'admins':
        if (user?.role !== 'SUPERUSER') {
          return <AccessDenied />;
        }
        return <AdminsTab />;
      case 'settings':
        if (user?.role !== 'SUPERUSER') {
          return <AccessDenied />;
        }
        return <SettingsTab />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <main className="lg:pl-64">
        <TopHeader />
        <div className="p-8">{renderTabContent()}</div>
      </main>
    </div>
  );
}

function OverviewTab() {
  const { user } = useAuth();
  const hotelId = user?.role === 'HOTEL_ADMIN' && user.hotelId ? user.hotelId : undefined;
  const { data: stats, isLoading: statsLoading } = useDashboardStats(hotelId);
  const { data: recentBookings, isLoading: bookingsLoading } = useRecentBookings(hotelId, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Visão Geral</h1>
        <p className="text-gray-500 mt-1">
          {user?.role === 'SUPERUSER'
            ? 'Bem-vindo ao painel de administração da StayGo'
            : 'Bem-vindo ao painel do seu hotel'}
        </p>
      </div>

      {statsLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Receita Total"
            value={stats.totalRevenue || 0}
            icon={DollarSign}
          />
          <StatCard
            title="Reservas"
            value={stats.totalBookings || 0}
            icon={Calendar}
          />
          <StatCard
            title="Taxa de Ocupação"
            value={`${stats.occupancyRate || 0}%`}
            icon={TrendingUp}
          />
          <StatCard
            title="Hóspedes Ativos"
            value={stats.activeGuests || 0}
            icon={Users}
          />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Receita Total" value={0} icon={DollarSign} />
          <StatCard title="Reservas" value={0} icon={Calendar} />
          <StatCard title="Taxa de Ocupação" value="0%" icon={TrendingUp} />
          <StatCard title="Hóspedes Ativos" value={0} icon={Users} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Reservas Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {bookingsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-gray-200 animate-pulse rounded-lg" />
                ))}
              </div>
            ) : recentBookings && recentBookings.length > 0 ? (
              <div className="space-y-3">
                {recentBookings.map((booking: any) => (
                  <div key={booking.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{booking.hotel?.name || 'Hotel'}</p>
                      <p className="text-sm text-gray-500">{new Date(booking.checkIn).toLocaleDateString('pt-PT')}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                      booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">Nenhuma reserva ainda.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500">Nenhuma atividade recente.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function HotelsTab() {
  const { user } = useAuth();
  const { data: hotels, isLoading } = useHotels();
  const createHotel = useCreateHotel();
  const updateHotel = useUpdateHotel();
  const deleteHotel = useDeleteHotel();

  const [showModal, setShowModal] = useState(false);
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(null);

  // Only fetch hotel details when editing/viewing
  const shouldFetchHotel = showModal && selectedHotelId !== null;
  const { data: editingHotel } = useHotel(selectedHotelId ?? 0, !shouldFetchHotel);

  const handleEdit = (hotel: Hotel) => {
    setSelectedHotelId(hotel.id);
    setShowModal(true);
  };

  const handleDelete = async (hotel: Hotel) => {
    if (confirm(`Tem certeza que deseja remover ${hotel.name}?`)) {
      await deleteHotel.mutateAsync(hotel.id);
    }
  };

  const handleView = (hotel: Hotel) => {
    console.log('handleView called:', hotel.id);
    setSelectedHotelId(hotel.id);
    setShowModal(true);
  };

  const handleSave = async (data: any) => {
    if (selectedHotelId) {
      await updateHotel.mutateAsync({ id: selectedHotelId, data });
    } else {
      await createHotel.mutateAsync(data);
    }
    setShowModal(false);
    setSelectedHotelId(null);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedHotelId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hotéis</h1>
          <p className="text-gray-500 mt-1">Gerencie os hotéis da plataforma</p>
        </div>
        {user?.role === 'SUPERUSER' && (
          <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
            <Plus size={18} />
            Adicionar Hotel
          </Button>
        )}
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
          </CardContent>
        </Card>
      ) : (
        <HotelsTable
          hotels={hotels || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
        />
      )}

      <HotelModal
        hotel={editingHotel}
        open={showModal}
        onClose={handleClose}
        onSave={handleSave}
        loading={createHotel.isPending || updateHotel.isPending}
      />
    </div>
  );
}

function RoomsTab() {
  const { user } = useAuth();
  const hotelId = user?.role === 'HOTEL_ADMIN' ? user.hotelId : undefined;
  const { data: rooms, isLoading } = useRooms(hotelId || 0);
  const createRoom = useCreateRoom(hotelId || 0);
  const updateRoom = useUpdateRoom(hotelId || 0);
  const deleteRoom = useDeleteRoom(hotelId || 0);

  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | undefined>();

  if (!hotelId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quartos</h1>
          <p className="text-gray-500 mt-1">Gerencie os quartos do hotel</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Nenhum hotel associado ao seu usuário.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const handleDelete = async (room: Room) => {
    if (confirm(`Tem certeza que deseja remover o quarto "${room.type}"?`)) {
      await deleteRoom.mutateAsync(room.id);
    }
  };

  const handleView = (room: Room) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const handleSave = async (data: any) => {
    if (selectedRoom) {
      await updateRoom.mutateAsync({ roomId: selectedRoom.id, data });
    } else {
      await createRoom.mutateAsync(data);
    }
    setShowModal(false);
    setSelectedRoom(undefined);
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedRoom(undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quartos</h1>
          <p className="text-gray-500 mt-1">Gerencie os quartos do hotel</p>
        </div>
        <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
          <Plus size={18} />
          Adicionar Quarto
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
          </CardContent>
        </Card>
      ) : (
        <RoomsTable
          rooms={rooms || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
        />
      )}

      <RoomModal
        room={selectedRoom}
        open={showModal}
        onClose={handleClose}
        onSave={handleSave}
        loading={createRoom.isPending || updateRoom.isPending}
      />
    </div>
  );
}

function BookingsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reservas</h1>
        <p className="text-gray-500 mt-1">Gerencie as reservas do hotel</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-500">Funcionalidade em desenvolvimento.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function StaffTab() {
  const { user } = useAuth();
  const hotelId = user?.role === 'HOTEL_ADMIN' && user.hotelId ? user.hotelId : undefined;
  const { data: staff, isLoading } = useStaff(hotelId);
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();

  const [showForm, setShowForm] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | undefined>();

  if (!hotelId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Funcionários</h1>
          <p className="text-gray-500 mt-1">Gerencie a equipe do hotel</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Nenhum hotel associado ao seu usuário.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleEdit = (member: Staff) => {
    setEditingStaff(member);
    setShowForm(true);
  };

  const handleDelete = async (member: Staff) => {
    if (confirm(`Tem certeza que deseja remover ${member.name}?`)) {
      await deleteStaff.mutateAsync({ id: member.id, hotelId });
    }
  };

  const handleSubmit = async (data: CreateStaffDto) => {
    if (editingStaff) {
      await updateStaff.mutateAsync({ id: editingStaff.id, data });
    } else {
      await createStaff.mutateAsync(data);
    }
    setShowForm(false);
    setEditingStaff(undefined);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingStaff(undefined);
  };

  if (showForm) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {editingStaff ? 'Editar Funcionário' : 'Novo Funcionário'}
          </h1>
          <p className="text-gray-500 mt-1">
            {editingStaff ? 'Atualize as informações do funcionário' : 'Adicione um novo membro à equipe'}
          </p>
        </div>
        <div className="flex justify-center">
          <StaffForm
            staff={editingStaff}
            hotelId={hotelId}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            loading={createStaff.isPending || updateStaff.isPending}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Funcionários</h1>
          <p className="text-gray-500 mt-1">Gerencie a equipe do hotel</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus size={18} />
          Adicionar
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
          </CardContent>
        </Card>
      ) : (
        <StaffTable
          staff={staff || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

function AnalyticsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 mt-1">Análise de dados e métricas</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-500">Funcionalidade em desenvolvimento.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function AdminsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Administradores</h1>
        <p className="text-gray-500 mt-1">Gerencie os administradores dos hotéis</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-500">Funcionalidade em desenvolvimento.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-500 mt-1">Configurações da plataforma</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-500">Funcionalidade em desenvolvimento.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function AccessDenied() {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm text-red-500">Acesso negado. Você não tem permissão para acessar esta página.</p>
      </CardContent>
    </Card>
  );
}
