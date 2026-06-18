import { useState, useRef, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

export interface GlowCardProps {
  children: React.ReactNode;
  glowColor?: 'blue' | 'purple' | 'cyan' | 'green' | 'red';
  hoverScale?: number;
  className?: string;
  onClick?: () => void;
  tilt?: boolean;
}

const glowColorMap: Record<string, string> = {
  blue: 'shadow-glow-blue',
  purple: 'shadow-glow-purple',
  cyan: 'shadow-glow-cyan',
  green: 'shadow-glow-green',
  red: 'shadow-glow-red',
};

const borderGradientMap: Record<string, string> = {
  blue: 'from-accent-blue/40 via-accent-blue/10 to-transparent',
  purple: 'from-accent-purple/40 via-accent-purple/10 to-transparent',
  cyan: 'from-accent-cyan/40 via-accent-cyan/10 to-transparent',
  green: 'from-accent-green/40 via-accent-green/10 to-transparent',
  red: 'from-accent-red/40 via-accent-red/10 to-transparent',
};

export function GlowCard({
  children,
  glowColor = 'blue',
  hoverScale = 1.03,
  className,
  onClick,
  tilt = false,
}: GlowCardProps) {
  const [tiltStyle, setTiltStyle] = useState({ rotateX: 0, rotateY: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!tilt || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate tilt angles (max ~10 degrees)
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    setTiltStyle({ rotateX, rotateY });
  };

  const handleMouseLeave = () => {
    if (tilt) {
      setTiltStyle({ rotateX: 0, rotateY: 0 });
    }
  };

  return (
    <motion.div
      ref={cardRef}
      className={cn(
        // Glassmorphism base
        'relative rounded-xl overflow-hidden',
        'backdrop-blur-[12px] bg-white/[0.05]',
        // Border glow via pseudo-element gradient
        'border border-white/10',
        // Cursor
        onClick && 'cursor-pointer',
        className
      )}
      style={{ perspective: tilt ? 1000 : undefined }}
      whileHover={{
        scale: hoverScale,
        ...(tilt && {
          rotateX: tiltStyle.rotateX,
          rotateY: tiltStyle.rotateY,
        }),
      }}
      animate={
        tilt
          ? { rotateX: tiltStyle.rotateX, rotateY: tiltStyle.rotateY }
          : undefined
      }
      transition={{
        scale: { duration: 0.2, ease: 'easeOut' },
        rotateX: { duration: 0.15, ease: 'easeOut' },
        rotateY: { duration: 0.15, ease: 'easeOut' },
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      {/* Gradient border glow overlay */}
      <div
        className={cn(
          'absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200',
          'bg-gradient-to-br',
          borderGradientMap[glowColor],
          'pointer-events-none group-hover:opacity-100'
        )}
        aria-hidden="true"
      />

      {/* Glow shadow on hover */}
      <motion.div
        className={cn(
          'absolute inset-0 rounded-xl pointer-events-none',
          glowColorMap[glowColor]
        )}
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        aria-hidden="true"
      />

      {/* Card background gradient */}
      <div
        className="absolute inset-0 bg-gradient-card rounded-xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
