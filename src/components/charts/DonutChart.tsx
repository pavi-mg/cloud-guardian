import { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  type TooltipProps,
} from 'recharts';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';
import type { DataPoint } from '@/types';

export interface DonutChartProps {
  data: DataPoint[];
  height?: number;
  animated?: boolean;
  className?: string;
  innerRadius?: number;
  outerRadius?: number;
  showLabels?: boolean;
}

const DEFAULT_COLORS = ['#00d4ff', '#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

function CustomTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload || payload.length === 0) return null;

  const entry = payload[0];

  return (
    <div className="rounded-lg border border-white/10 bg-dark-800/90 px-4 py-3 shadow-lg backdrop-blur-md">
      <p className="text-sm font-medium" style={{ color: entry.payload?.fill }}>
        {entry.name}
      </p>
      <p className="text-sm text-gray-300">{entry.value}</p>
    </div>
  );
}

export function DonutChart({
  data,
  height = 300,
  animated = true,
  className,
  innerRadius = 60,
  outerRadius = 90,
  showLabels = false,
}: DonutChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Extract the value key (first numeric key that isn't 'name')
  const valueKey = data.length > 0
    ? Object.keys(data[0]).find((k) => k !== 'name' && typeof data[0][k] === 'number') ?? 'value'
    : 'value';

  return (
    <motion.div
      className={cn('w-full', className)}
      initial={animated ? { opacity: 0, scale: 0.9 } : undefined}
      animate={animated ? { opacity: 1, scale: 1 } : undefined}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={activeIndex !== null ? outerRadius + 6 : outerRadius}
            dataKey={valueKey}
            nameKey="name"
            paddingAngle={2}
            animationDuration={animated ? 1200 : 0}
            animationEasing="ease-out"
            onMouseEnter={(_, index) => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
            label={showLabels ? ({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%` : undefined}
            labelLine={showLabels}
          >
            {data.map((entry, index) => {
              const color = (entry as Record<string, unknown>).color as string | undefined
                ?? DEFAULT_COLORS[index % DEFAULT_COLORS.length];
              const isActive = activeIndex === index;

              return (
                <Cell
                  key={`cell-${index}`}
                  fill={color}
                  stroke="transparent"
                  style={{
                    filter: isActive ? `drop-shadow(0 0 8px ${color})` : 'none',
                    transition: 'filter 0.2s ease',
                  }}
                />
              );
            })}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
