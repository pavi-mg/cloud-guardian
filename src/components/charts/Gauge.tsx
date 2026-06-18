import { useEffect, useMemo, useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { cn } from '@/utils/cn';

interface GaugeProps {
  value: number;
  maxValue: number;
  label: string;
  unit: string;
  size?: 'sm' | 'md' | 'lg';
  thresholds?: {
    warning: number; // percentage of maxValue
    critical: number; // percentage of maxValue
  };
  animated?: boolean;
}

const SIZE_CONFIG = {
  sm: { dimension: 100, strokeWidth: 8, fontSize: 'text-lg', unitSize: 'text-xs', labelSize: 'text-[10px]' },
  md: { dimension: 150, strokeWidth: 10, fontSize: 'text-2xl', unitSize: 'text-sm', labelSize: 'text-xs' },
  lg: { dimension: 200, strokeWidth: 12, fontSize: 'text-3xl', unitSize: 'text-base', labelSize: 'text-sm' },
} as const;

const COLORS = {
  green: '#10b981',
  amber: '#f59e0b',
  red: '#ef4444',
} as const;

function getGlowColor(value: number, maxValue: number, thresholds?: { warning: number; critical: number }) {
  if (!thresholds) return COLORS.green;

  const percentage = (value / maxValue) * 100;
  if (percentage >= thresholds.critical) return COLORS.red;
  if (percentage >= thresholds.warning) return COLORS.amber;
  return COLORS.green;
}

function getGlowShadow(color: string) {
  return `0 0 20px ${color}66, 0 0 40px ${color}33`;
}

export function Gauge({
  value,
  maxValue,
  label,
  unit,
  size = 'md',
  thresholds,
  animated = true,
}: GaugeProps) {
  const config = SIZE_CONFIG[size];
  const { dimension, strokeWidth } = config;

  const radius = (dimension - strokeWidth) / 2;
  const center = dimension / 2;

  // 270-degree sweep arc
  const sweepAngle = 270;
  const startAngle = 135; // Start from bottom-left (135 degrees)
  const circumference = (sweepAngle / 360) * 2 * Math.PI * radius;

  const clampedValue = Math.min(Math.max(value, 0), maxValue);
  const percentage = maxValue > 0 ? clampedValue / maxValue : 0;
  const targetOffset = circumference * (1 - percentage);

  const color = useMemo(
    () => getGlowColor(clampedValue, maxValue, thresholds),
    [clampedValue, maxValue, thresholds]
  );

  // Animated dash offset using framer-motion
  const motionOffset = useMotionValue(circumference);
  const dashOffset = useTransform(motionOffset, (v) => v);

  // Animated display value
  const motionDisplayValue = useMotionValue(0);
  const displayValueRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!animated) {
      motionOffset.set(targetOffset);
      if (displayValueRef.current) {
        displayValueRef.current.textContent = formatValue(clampedValue);
      }
      return;
    }

    const offsetAnimation = animate(motionOffset, targetOffset, {
      duration: 0.5,
      ease: 'easeOut',
    });

    const valueAnimation = animate(motionDisplayValue, clampedValue, {
      duration: 0.5,
      ease: 'easeOut',
      onUpdate: (latest) => {
        if (displayValueRef.current) {
          displayValueRef.current.textContent = formatValue(latest);
        }
      },
    });

    return () => {
      offsetAnimation.stop();
      valueAnimation.stop();
    };
  }, [clampedValue, targetOffset, animated, motionOffset, motionDisplayValue]);

  // Describe arc path
  const arcPath = useMemo(() => {
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = ((startAngle + sweepAngle) * Math.PI) / 180;

    const x1 = center + radius * Math.cos(startRad);
    const y1 = center + radius * Math.sin(startRad);
    const x2 = center + radius * Math.cos(endRad);
    const y2 = center + radius * Math.sin(endRad);

    const largeArc = sweepAngle > 180 ? 1 : 0;

    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  }, [center, radius, startAngle, sweepAngle]);

  return (
    <div
      className={cn('flex flex-col items-center gap-2')}
      role="meter"
      aria-valuenow={clampedValue}
      aria-valuemin={0}
      aria-valuemax={maxValue}
      aria-label={`${label}: ${clampedValue} ${unit}`}
    >
      <div
        className="relative"
        style={{
          width: dimension,
          height: dimension,
          filter: `drop-shadow(${getGlowShadow(color)})`,
        }}
      >
        <svg
          width={dimension}
          height={dimension}
          viewBox={`0 0 ${dimension} ${dimension}`}
          className="transform -rotate-0"
        >
          {/* Background arc */}
          <path
            d={arcPath}
            fill="none"
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Foreground arc (animated) */}
          <motion.path
            d={arcPath}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset: dashOffset }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="flex items-baseline gap-0.5">
            <span
              ref={displayValueRef}
              className={cn(config.fontSize, 'font-bold text-white')}
            >
              {animated ? '0' : formatValue(clampedValue)}
            </span>
            <span className={cn(config.unitSize, 'text-gray-400')}>
              {unit}
            </span>
          </div>
        </div>
      </div>

      <span className={cn(config.labelSize, 'text-gray-400 text-center')}>
        {label}
      </span>
    </div>
  );
}

function formatValue(value: number): string {
  // Show up to 1 decimal place if value has decimals
  if (Number.isInteger(value)) {
    return Math.round(value).toString();
  }
  return value.toFixed(1);
}
