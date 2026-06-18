import { cn } from '@/utils/cn';
import type { BadgeSeverity } from '@/types';

export interface BadgeProps {
  severity: BadgeSeverity;
  children: React.ReactNode;
  pulse?: boolean;
}

const severityStyles: Record<BadgeSeverity, string> = {
  info: 'bg-accent-blue/15 text-accent-blue border-accent-blue/30',
  warning: 'bg-accent-amber/15 text-accent-amber border-accent-amber/30',
  critical: 'bg-accent-red/15 text-accent-red border-accent-red/30',
};

export function Badge({ severity, children, pulse = false }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
        severityStyles[severity],
        pulse && 'animate-pulse-glow'
      )}
    >
      {pulse && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full',
            severity === 'info' && 'bg-accent-blue',
            severity === 'warning' && 'bg-accent-amber',
            severity === 'critical' && 'bg-accent-red'
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
