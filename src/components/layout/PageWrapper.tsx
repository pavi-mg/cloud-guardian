import { motion, AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import type { AnimationVariant, PageTransitionConfig } from '@/types'

interface PageWrapperProps {
  children: React.ReactNode
  className?: string
  animationVariant?: AnimationVariant
}

const variants: Record<AnimationVariant, PageTransitionConfig> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },
  slideLeft: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },
  scale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },
}

/**
 * PageWrapper wraps page content with Framer Motion enter/exit animations.
 * Uses useLocation() as a key for AnimatePresence so that route changes
 * trigger exit/enter transitions.
 *
 * Animation variants:
 * - fade: opacity 0→1 (enter), 1→0 (exit)
 * - slideUp: opacity + y offset (enter from below, exit upward)
 * - slideLeft: opacity + x offset (enter from right, exit left)
 * - scale: opacity + scale 0.95→1 (enter), 1→0.95 (exit)
 *
 * Duration: 300ms with easeOut for all variants.
 */
export function PageWrapper({
  children,
  className,
  animationVariant = 'fade',
}: PageWrapperProps) {
  const location = useLocation()
  const config = variants[animationVariant]

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={config.initial}
        animate={config.animate}
        exit={config.exit}
        transition={config.transition}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

/**
 * Helper to get animation config for a given variant.
 * Useful for testing or programmatic access to transition configs.
 */
export function getPageTransitionConfig(
  variant: AnimationVariant = 'fade'
): PageTransitionConfig {
  return variants[variant]
}

export default PageWrapper
