import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react';
import { GlowCard } from '@/components/ui/GlowCard';
import { useCountUp } from '@/hooks/useCountUp';
import { cn } from '@/utils/cn';

export interface StatsCardProps {
  title: string;
  value: number;
  suffix?: string;
  prefix?: string;
  icon: LucideIcon;
  trend?: { value: number; direction: 'up' | 'down' };
  glowColor: 'blue' | 'purple' | 'cyan' | 'green';
  /** Delay in seconds for staggered entrance animation */
  delay?: number;
}

const iconColorMap: Record<StatsCardProps['glowColor'], string> = {
  blue: 'text-accent-blue drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]',
  purple: 'text-accent-purple drop-shadow-[0_0_8px_rgba(168,85,247,0.6)]',
  cyan: 'text-accent-cyan drop-shadow-[0_0_8px_rgba(0,212,255,0.6)]',
  green: 'text-accent-green drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]',
};

const iconBgMap: Record<StatsCardProps['glowColor'], string> = {
  blue: 'bg-accent-blue/10',
  purple: 'bg-accent-purple/10',
  cyan: 'bg-accent-cyan/10',
  green: 'bg-accent-green/10',
};

const trendColorMap: Record<'up' | 'down', string> = {
  up: 'text-green-400',
  down: 'text-red-400',
};

export function StatsCard({
  title,
  value,
  suffix,
  prefix,
  icon: Icon,
  trend,
  glowColor,
  delay = 0,
}: StatsCardProps) {
  const animatedValue = useCountUp(value, 2000);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      <GlowCard glowColor={glowColor} className="p-6">
        <div className="flex items-start justify-between">
          {/* Icon */}
          <div
            className={cn(
              'flex items-center justify-center w-12 h-12 rounded-lg',
              iconBgMap[glowColor]
            )}
          >
            <Icon className={cn('w-6 h-6', iconColorMap[glowColor])} />
          </div>

          {/* Trend indicator */}
          {trend && (
            <div
              className={cn(
                'flex items-center gap-1 text-sm font-medium',
                trendColorMap[trend.direction]
              )}
            >
              {trend.direction === 'up' ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{trend.value}%</span>
            </div>
          )}
        </div>

        {/* Value with prefix/suffix */}
        <div className="mt-4">
          <p className="text-2xl font-bold text-white">
            {prefix && <span>{prefix}</span>}
            <span>{animatedValue}</span>
            {suffix && <span>{suffix}</span>}
          </p>
        </div>

        {/* Title */}
        <p className="mt-1 text-sm text-gray-400">{title}</p>
      </GlowCard>
    </motion.div>
  );
}
