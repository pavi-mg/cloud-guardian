import { motion } from 'framer-motion';
import { clsx } from 'clsx';

interface LightningBoltProps {
  className?: string;
}

/**
 * LightningBolt — animated lightning bolt SVG with neon glow effect.
 * Used as the Cloud Guardian logo/icon on the landing page.
 *
 * Features:
 * - Custom SVG lightning bolt path
 * - Pulse animation cycling opacity via framer-motion
 * - Neon glow filter using electric-blue/cyan (#00d4ff)
 *
 * @validates Requirements 6.1, 16.1
 */
export function LightningBolt({ className }: LightningBoltProps) {
  return (
    <motion.div
      className={clsx('inline-flex items-center justify-center', className)}
      animate={{
        opacity: [1, 0.5, 1],
        filter: [
          'drop-shadow(0 0 8px #00d4ff) drop-shadow(0 0 20px #00d4ff)',
          'drop-shadow(0 0 4px #00d4ff) drop-shadow(0 0 10px #00d4ff)',
          'drop-shadow(0 0 8px #00d4ff) drop-shadow(0 0 20px #00d4ff)',
        ],
      }}
      transition={{
        duration: 2,
        ease: 'easeInOut',
        repeat: Infinity,
      }}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Glow filter definition */}
        <defs>
          <filter id="lightning-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="lightning-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00d4ff" />
            <stop offset="50%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>

        {/* Lightning bolt path */}
        <path
          d="M38 4L16 36h12L24 60l24-32H36L38 4z"
          fill="url(#lightning-gradient)"
          stroke="#00d4ff"
          strokeWidth="1.5"
          strokeLinejoin="round"
          filter="url(#lightning-glow)"
        />
      </svg>
    </motion.div>
  );
}
