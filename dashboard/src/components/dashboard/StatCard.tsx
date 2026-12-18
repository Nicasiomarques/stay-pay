import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatCurrency, formatNumber } from '@/lib/format';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  /** How numeric values are rendered. Strings are always shown as-is. */
  format?: 'currency' | 'number';
  hint?: string;
}

export function StatCard({ title, value, change, icon: Icon, trend, format = 'currency', hint }: StatCardProps) {
  const formatValue = (val: string | number) => {
    if (typeof val === 'number') {
      return format === 'currency' ? formatCurrency(val) : formatNumber(val);
    }
    return val;
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{formatValue(value)}</p>
          {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {trend === 'up' && <TrendingUp className="w-4 h-4 text-green-600" />}
              {trend === 'down' && <TrendingDown className="w-4 h-4 text-red-600" />}
              {trend === 'neutral' && <Minus className="w-4 h-4 text-gray-400" />}
              <span
                className={cn(
                  'text-xs font-medium',
                  trend === 'up' && 'text-green-600',
                  trend === 'down' && 'text-red-600',
                  trend === 'neutral' && 'text-gray-400'
                )}
              >
                {change > 0 ? '+' : ''}{change}%
              </span>
              <span className="text-xs text-gray-500 ml-1">vs mês anterior</span>
            </div>
          )}
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
