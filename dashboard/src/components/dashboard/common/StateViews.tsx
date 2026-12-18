import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertTriangle, Inbox, WifiOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getErrorMessage, isNetworkError } from '@/lib/api';

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  /** Render without the surrounding card (e.g. inside another card). */
  bare?: boolean;
}

export function ErrorState({ error, onRetry, title, bare = false }: ErrorStateProps) {
  const offline = isNetworkError(error);
  const Icon = offline ? WifiOff : AlertTriangle;
  const content = (
    <div role="alert" className="text-center py-8">
      <div className="mx-auto h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center mb-3">
        <Icon className="h-6 w-6 text-amber-700" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-gray-900">
        {title ?? (offline ? 'Servidor indisponível' : 'Não foi possível carregar os dados')}
      </h3>
      <p className="text-sm text-gray-600 mt-1 max-w-md mx-auto">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
  if (bare) return content;
  return (
    <Card>
      <CardContent className="pt-6">{content}</CardContent>
    </Card>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon: Icon = Inbox, action }: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <div className="mx-auto h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
        <Icon className="h-6 w-6 text-gray-500" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      {description && <p className="text-sm text-gray-600 mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="A carregar">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-xl" />
      ))}
    </div>
  );
}

interface FeedbackProps {
  type: 'success' | 'error';
  message: string;
  onDismiss?: () => void;
}

/** Inline success/error banner for form-level feedback (transient feedback uses toast from '@/components/ui/toaster'). */
export function Feedback({ type, message, onDismiss }: FeedbackProps) {
  const styles = type === 'success'
    ? 'border-green-200 bg-green-50 text-green-800'
    : 'border-red-200 bg-red-50 text-red-800';
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`flex items-start justify-between gap-4 rounded-lg border px-4 py-3 text-sm ${styles}`}>
      <span>{message}</span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="font-medium underline-offset-2 hover:underline">
          Fechar
        </button>
      )}
    </div>
  );
}
