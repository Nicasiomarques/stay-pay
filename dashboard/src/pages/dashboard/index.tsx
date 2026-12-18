import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { TopHeader } from '@/components/dashboard/TopHeader';
import { OverviewTab } from '@/components/dashboard/tabs/OverviewTab';
import { HotelsTab } from '@/components/dashboard/tabs/HotelsTab';
import { RoomsTab } from '@/components/dashboard/tabs/RoomsTab';
import { BookingsTab } from '@/components/dashboard/tabs/BookingsTab';
import { StaffTab } from '@/components/dashboard/tabs/StaffTab';
import { AnalyticsTab } from '@/components/dashboard/tabs/AnalyticsTab';
import { AdminsTab } from '@/components/dashboard/tabs/AdminsTab';
import { SettingsTab } from '@/components/dashboard/tabs/SettingsTab';
import { AccessDenied } from '@/components/dashboard/tabs/AccessDenied';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();
  const activeTab = (router.query.tab as string) || 'overview';

  useEffect(() => {
    if (!loading && !isAuthenticated) {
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
        return user?.role !== 'SUPERUSER' ? <AccessDenied /> : <AdminsTab />;
      case 'settings':
        return user?.role !== 'SUPERUSER' ? <AccessDenied /> : <SettingsTab />;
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