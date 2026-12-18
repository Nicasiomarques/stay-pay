import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type { AppProps } from 'next/app';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { WifiOff } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import '@/styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: (failureCount, error) => {
        if (!error || !(error as any)?.response) return false;
        const status = (error as any)?.response?.status;
        if (status === 401 || status === 403) return false;
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
    },
  },
});

function NetworkBanner() {
  const { networkError } = useAuth();

  if (!networkError) return null;

  return (
    <div role="status" className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-gray-900 py-2 px-4 text-center text-sm font-medium flex items-center justify-center gap-2">
      <WifiOff className="h-4 w-4" aria-hidden="true" />
      <span>Servidor indisponível — a tentar reconectar...</span>
    </div>
  );
}

export default function App({ Component, pageProps }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NetworkBanner />
        <Component {...pageProps} />
        <Toaster />
      </AuthProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}