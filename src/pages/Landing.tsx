import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ParticleBackground } from '@/components/effects/ParticleBackground'
import { LightningBolt } from '@/components/effects/LightningBolt'
import { Button } from '@/components/ui/Button'
import { PageWrapper } from '@/components/layout/PageWrapper'

/**
 * Landing Page — public entry page with particle background, hero content,
 * and CTA buttons for Sign In / Sign Up.
 *
 * Features:
 * - Lightning-variant particle background with interactive mouse tracking
 * - Hero entrance animation (opacity 0→1, translateY 20→0, 800ms)
 * - "Cloud Guardian" title with neon glow effect
 * - Tagline and CTA buttons above particle canvas (z-index layering)
 * - CTA buttons navigate to /signin and /signup with page transitions
 *
 * @validates Requirements 6.1, 6.2, 6.3, 6.4, 6.5
 */
export default function Landing() {
  const navigate = useNavigate()

  return (
    <PageWrapper animationVariant="fade">
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#0a0a1a] to-[#1a1a2e]">
        {/* Particle background - lightning variant with interactive mouse tracking (Req 6.1) */}
        <ParticleBackground variant="lightning" interactive density="medium" />

        {/* Hero content above particle canvas (Req 6.3 - z-index layering) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4"
        >
          {/* Lightning bolt logo */}
          <LightningBolt className="w-24 h-24 mb-6" />

          {/* Title with neon glow (Req 6.3) */}
          <h1
            className="text-5xl md:text-6xl font-bold text-white text-center"
            style={{
              textShadow:
                '0 0 10px rgba(0, 212, 255, 0.5), 0 0 20px rgba(0, 212, 255, 0.3), 0 0 40px rgba(0, 212, 255, 0.2)',
            }}
          >
            Cloud Guardian
          </h1>

          {/* Tagline (Req 6.3) */}
          <p className="text-gray-400 text-lg md:text-xl mt-4 text-center max-w-md">
            Protect. Monitor. Optimize your Cloud.
          </p>

          {/* CTA buttons (Req 6.4, 6.5) */}
          <div className="flex gap-4 mt-10">
            <Button
              variant="primary"
              glow
              onClick={() => navigate('/signin')}
            >
              Sign In
            </Button>
            <Button
              variant="outline"
              glow
              onClick={() => navigate('/signup')}
            >
              Sign Up
            </Button>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  )
}
