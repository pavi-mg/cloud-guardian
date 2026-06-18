import { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/utils/cn';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'outline' | 'ghost';
  glow?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: [
    'bg-gradient-to-r from-electric-blue to-electric-purple',
    'text-white font-semibold',
    'border border-transparent',
  ].join(' '),
  outline: [
    'bg-transparent',
    'border border-electric-blue text-electric-blue',
    'hover:bg-electric-blue/10',
  ].join(' '),
  ghost: [
    'bg-transparent',
    'border border-transparent text-gray-300',
    'hover:bg-white/5 hover:text-white',
  ].join(' '),
};

const glowStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'hover:shadow-glow-blue',
  outline: 'hover:shadow-glow-blue',
  ghost: 'hover:shadow-[0_0_12px_rgba(255,255,255,0.1)]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', glow = false, fullWidth = false, className, children, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        className={cn(
          'relative px-6 py-2.5 rounded-lg text-sm font-medium',
          'transition-shadow duration-200 ease-out',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue/50',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          variantStyles[variant],
          glow && glowStyles[variant],
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {children}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';
