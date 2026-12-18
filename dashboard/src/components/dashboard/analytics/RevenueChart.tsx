import { useState } from 'react';
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/lib/format';
import { niceTicks, type RevenueBucket } from './revenueBuckets';

const WIDTH = 720;
const HEIGHT = 280;
const M = { top: 16, right: 12, bottom: 44, left: 72 };
const PLOT_W = WIDTH - M.left - M.right;
const PLOT_H = HEIGHT - M.top - M.bottom;
const BAR_COLOR = '#0E64D2'; // brand primary, 5.5:1 on white
const BAR_HOVER = '#0A4FA3';

/** Bar with a 4px rounded top, anchored square on the baseline. */
function barPath(x: number, y: number, w: number, h: number): string {
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

interface RevenueChartProps {
  buckets: RevenueBucket[];
  /** Describes the bucket unit for the x-axis title, e.g. "Dia". */
  xAxisTitle: string;
}

export function RevenueChart({ buckets, xAxisTitle }: RevenueChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const maxRevenue = Math.max(...buckets.map((b) => b.revenue), 0);
  const ticks = niceTicks(maxRevenue);
  const yMax = ticks[ticks.length - 1] || 1;
  const slot = PLOT_W / buckets.length;
  const gap = Math.min(2, slot * 0.2);
  const barW = Math.max(1, Math.min(slot - gap, 40));
  const labelEvery = Math.ceil(buckets.length / 10);
  const y = (v: number) => M.top + PLOT_H - (v / yMax) * PLOT_H;
  const active = hovered !== null ? buckets[hovered] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Gráfico de barras da receita por ${xAxisTitle.toLowerCase()}. Detalhes na tabela abaixo.`}
        onMouseLeave={() => setHovered(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={WIDTH - M.right} y1={y(t)} y2={y(t)} stroke="#E5E7EB" strokeWidth={1} />
            <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-gray-600" fontSize={11}>
              {formatCompactCurrency(t)}
            </text>
          </g>
        ))}
        <text
          transform={`translate(14 ${M.top + PLOT_H / 2}) rotate(-90)`}
          textAnchor="middle"
          className="fill-gray-700"
          fontSize={12}
        >
          Receita (Kz)
        </text>

        {buckets.map((b, i) => {
          const x = M.left + i * slot + (slot - barW) / 2;
          const h = Math.max(0, M.top + PLOT_H - y(b.revenue));
          return (
            <g key={b.key}>
              {h > 0 && (
                <path d={barPath(x, y(b.revenue), barW, h)} fill={hovered === i ? BAR_HOVER : BAR_COLOR} />
              )}
              {/* Full-height hit target, larger than the bar itself. */}
              <rect
                x={M.left + i * slot}
                y={M.top}
                width={slot}
                height={PLOT_H}
                fill="transparent"
                onMouseEnter={() => setHovered(i)}
              />
              {i % labelEvery === 0 && (
                <text x={M.left + i * slot + slot / 2} y={M.top + PLOT_H + 16} textAnchor="middle" className="fill-gray-600" fontSize={11}>
                  {b.label}
                </text>
              )}
            </g>
          );
        })}
        <line x1={M.left} x2={WIDTH - M.right} y1={M.top + PLOT_H} y2={M.top + PLOT_H} stroke="#9CA3AF" strokeWidth={1} />
        <text x={M.left + PLOT_W / 2} y={HEIGHT - 6} textAnchor="middle" className="fill-gray-700" fontSize={12}>
          {xAxisTitle}
        </text>
      </svg>

      {active && hovered !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-md"
          style={{ left: `${((M.left + hovered * slot + slot / 2) / WIDTH) * 100}%` }}
        >
          <p className="font-medium text-gray-900">{active.fullLabel}</p>
          <p className="text-gray-700">{formatCurrency(active.revenue)}</p>
          <p className="text-gray-500">{formatNumber(active.bookings)} reserva(s)</p>
        </div>
      )}

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-primary font-medium">Ver dados em tabela</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full text-left">
            <thead className="text-xs uppercase text-gray-600">
              <tr>
                <th scope="col" className="py-1 pr-4">{xAxisTitle}</th>
                <th scope="col" className="py-1 pr-4 text-right">Receita</th>
                <th scope="col" className="py-1 text-right">Reservas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {buckets.map((b) => (
                <tr key={b.key}>
                  <td className="py-1 pr-4">{b.fullLabel}</td>
                  <td className="py-1 pr-4 text-right tabular-nums">{formatCurrency(b.revenue)}</td>
                  <td className="py-1 text-right tabular-nums">{formatNumber(b.bookings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
