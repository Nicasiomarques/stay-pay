/**
 * Minimal toast system (no dependency).
 *
 *   import { toast } from '@/components/ui/toaster';
 *   toast.success('Hotel removido.');
 *   toast.error(getErrorMessage(err));
 *
 * <Toaster /> is mounted once in pages/_app.tsx. Toasts are announced through an
 * aria-live region (polite for success/info, assertive for errors) and can be
 * dismissed with the close button or Escape.
 */
import { useEffect, useSyncExternalStore } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

const DURATION: Record<ToastType, number> = { success: 4000, info: 4000, error: 7000 };
const MAX_VISIBLE = 4;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const timers = new Map<number, ReturnType<typeof setTimeout>>();

const emit = () => listeners.forEach((listener) => listener());

function dismiss(id: number) {
  const timer = timers.get(id);
  if (timer) clearTimeout(timer);
  timers.delete(id);
  items = items.filter((item) => item.id !== id);
  emit();
}

function show(type: ToastType, message: string) {
  const id = nextId++;
  items = [...items, { id, type, message }].slice(-MAX_VISIBLE);
  timers.set(id, setTimeout(() => dismiss(id), DURATION[type]));
  emit();
  return id;
}

export const toast = {
  success: (message: string) => show('success', message),
  error: (message: string) => show('error', message),
  info: (message: string) => show('info', message),
  dismiss,
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getSnapshot = () => items;
const getServerSnapshot = (): ToastItem[] => [];

const STYLES: Record<ToastType, { icon: typeof Info; className: string; iconClassName: string }> = {
  success: { icon: CheckCircle2, className: 'border-green-200', iconClassName: 'text-green-600' },
  error: { icon: AlertCircle, className: 'border-red-200', iconClassName: 'text-red-600' },
  info: { icon: Info, className: 'border-blue-200', iconClassName: 'text-blue-600' },
};

export function Toaster() {
  const toasts = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Escape closes the most recent toast
  useEffect(() => {
    if (toasts.length === 0) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss(toasts[toasts.length - 1].id);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toasts]);

  const render = (list: ToastItem[]) =>
    list.map(({ id, type, message }) => {
      const { icon: Icon, className, iconClassName } = STYLES[type];
      return (
        <div
          key={id}
          className={cn(
            'pointer-events-auto flex w-full items-start gap-3 rounded-lg border bg-white p-4 text-sm text-gray-900 shadow-lg',
            'animate-in fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none',
            className
          )}
        >
          <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconClassName)} aria-hidden="true" />
          <p className="flex-1 leading-5">{message}</p>
          <button
            type="button"
            onClick={() => dismiss(id)}
            className="-m-1 rounded p-1 text-gray-500 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            aria-label="Fechar notificação"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      );
    });

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      <div role="status" aria-live="polite" className="flex flex-col gap-2">
        {render(toasts.filter((t) => t.type !== 'error'))}
      </div>
      <div role="alert" aria-live="assertive" className="flex flex-col gap-2">
        {render(toasts.filter((t) => t.type === 'error'))}
      </div>
    </div>
  );
}
