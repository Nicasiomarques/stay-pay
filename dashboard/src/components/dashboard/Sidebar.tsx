import { useRouter } from 'next/router';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Building,
  DoorOpen,
  Calendar,
  Users,
  BarChart3,
  Shield,
  Settings,
  LogOut,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface MenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  roles?: string[];
}

const menuItems: MenuItem[] = [
  { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'hotels', label: 'Hotéis', icon: Building, roles: ['SUPERUSER'] },
  { id: 'rooms', label: 'Quartos', icon: DoorOpen, roles: ['HOTEL_ADMIN'] },
  { id: 'bookings', label: 'Reservas', icon: Calendar },
  { id: 'staff', label: 'Funcionários', icon: Users, roles: ['HOTEL_ADMIN'] },
  { id: 'analytics', label: 'Análises', icon: BarChart3 },
  { id: 'admins', label: 'Administradores', icon: Shield, roles: ['SUPERUSER'] },
  { id: 'settings', label: 'Definições', icon: Settings },
];

export function Sidebar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const activeTab = (router.query.tab as string) || 'overview';

  const handleTabClick = (tabId: string) => {
    router.push(`/dashboard?tab=${tabId}`, undefined, { shallow: true });
  };

  const userRole = user?.role;

  const filteredItems = menuItems.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(userRole || '');
  });


  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-gray-200 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Building className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold text-gray-900">StayGo</span>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
                className={cn(
                  'w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  activeTab === item.id
                    ? 'bg-primary text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 p-4">
          <button
            onClick={() => logout()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <LogOut size={18} aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>
    </aside>
  );
}
