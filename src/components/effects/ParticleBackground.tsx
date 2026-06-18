import { useCallback, useEffect, useMemo, useState } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import type { Container, ISourceOptions } from '@tsparticles/engine';

// ============================================================
// ParticleBackground - Canvas particle effects with variants
// ============================================================

export interface ParticleBackgroundProps {
  variant: 'lightning' | 'stars' | 'network' | 'snow';
  density?: 'low' | 'medium' | 'high';
  color?: string;
  interactive?: boolean;
}

const DENSITY_MAP: Record<'low' | 'medium' | 'high', number> = {
  low: 30,
  medium: 60,
  high: 120,
};

/**
 * Detects if the device is likely low-end based on hardware concurrency
 * and device memory (when available).
 */
function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 2 || memory <= 2;
}

/**
 * Checks if canvas is supported by attempting to get a 2d context.
 */
function isCanvasSupported(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext && canvas.getContext('2d'));
  } catch {
    return false;
  }
}

/**
 * Builds the tsparticles options object for the given variant.
 */
function getVariantOptions(
  variant: ParticleBackgroundProps['variant'],
  density: 'low' | 'medium' | 'high',
  color: string,
  interactive: boolean,
  lowEnd: boolean
): ISourceOptions {
  const particleCount = lowEnd
    ? Math.floor(DENSITY_MAP[density] * 0.4)
    : DENSITY_MAP[density];

  const fpsLimit = lowEnd ? 30 : 60;

  const interactivity: ISourceOptions['interactivity'] = interactive
    ? {
        detectsOn: 'canvas' as const,
        events: {
          onHover: {
            enable: true,
            mode: 'attract',
          },
        },
        modes: {
          attract: {
            distance: 120,
            duration: 0.4,
            speed: 1,
          },
          repulse: {
            distance: 120,
            duration: 0.4,
            speed: 1,
          },
        },
      }
    : {
        detectsOn: 'canvas' as const,
        events: {
          onHover: { enable: false },
        },
      };

  const baseConfig: ISourceOptions = {
    fullScreen: false,
    fpsLimit,
    interactivity,
    detectRetina: !lowEnd,
  };

  switch (variant) {
    case 'lightning':
      return {
        ...baseConfig,
        particles: {
          number: { value: particleCount, density: { enable: true } },
          color: { value: color },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.3, max: 0.8 }, animation: { enable: true, speed: 3, sync: false } },
          size: { value: { min: 1, max: 3 } },
          links: {
            enable: true,
            distance: 150,
            color: color,
            opacity: 0.5,
            width: 1.5,
          },
          move: {
            enable: true,
            speed: { min: 3, max: 6 },
            direction: 'none',
            random: true,
            straight: false,
            outModes: { default: 'bounce' },
          },
        },
      };

    case 'stars':
      return {
        ...baseConfig,
        particles: {
          number: { value: particleCount, density: { enable: true } },
          color: { value: color },
          shape: { type: 'circle' },
          opacity: {
            value: { min: 0.1, max: 0.8 },
            animation: { enable: true, speed: 0.5, sync: false },
          },
          size: { value: { min: 0.5, max: 2.5 } },
          move: {
            enable: true,
            speed: { min: 0.2, max: 0.8 },
            direction: 'none',
            random: true,
            straight: false,
            outModes: { default: 'out' },
          },
          twinkle: {
            particles: { enable: true, frequency: 0.05, opacity: 1 },
          },
        },
      };

    case 'network':
      return {
        ...baseConfig,
        particles: {
          number: { value: particleCount, density: { enable: true } },
          color: { value: color },
          shape: { type: 'circle' },
          opacity: { value: 0.6 },
          size: { value: { min: 2, max: 4 } },
          links: {
            enable: true,
            distance: 180,
            color: color,
            opacity: 0.3,
            width: 1,
          },
          move: {
            enable: true,
            speed: { min: 0.5, max: 1.5 },
            direction: 'none',
            random: false,
            straight: false,
            outModes: { default: 'bounce' },
          },
        },
      };

    case 'snow':
      return {
        ...baseConfig,
        particles: {
          number: { value: particleCount, density: { enable: true } },
          color: { value: color },
          shape: { type: 'circle' },
          opacity: { value: { min: 0.3, max: 0.8 } },
          size: { value: { min: 1, max: 4 } },
          move: {
            enable: true,
            speed: { min: 0.5, max: 2 },
            direction: 'bottom',
            random: false,
            straight: false,
            outModes: { default: 'out' },
            drift: { min: -0.5, max: 0.5 },
          },
          wobble: {
            enable: true,
            distance: 10,
            speed: { min: -2, max: 2 },
          },
        },
      };
  }
}

/**
 * Static gradient fallback when canvas is not supported or initialization fails.
 */
function StaticGradientFallback() {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 50%, rgba(0, 212, 255, 0.05) 0%, transparent 70%)',
      }}
      aria-hidden="true"
    />
  );
}

export function ParticleBackground({
  variant,
  density = 'medium',
  color = '#00d4ff',
  interactive = false,
}: ParticleBackgroundProps) {
  const [engineReady, setEngineReady] = useState(false);
  const [initFailed, setInitFailed] = useState(false);
  const [containerInstance, setContainerInstance] = useState<Container | null>(null);

  const lowEnd = useMemo(() => isLowEndDevice(), []);
  const canvasSupported = useMemo(() => isCanvasSupported(), []);

  // Initialize the tsparticles engine once
  useEffect(() => {
    if (!canvasSupported) {
      setInitFailed(true);
      return;
    }

    let cancelled = false;

    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    })
      .then(() => {
        if (!cancelled) setEngineReady(true);
      })
      .catch(() => {
        if (!cancelled) setInitFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [canvasSupported]);

  // Clean up particle instance on unmount
  useEffect(() => {
    return () => {
      if (containerInstance) {
        containerInstance.destroy();
      }
    };
  }, [containerInstance]);

  const particlesLoaded = useCallback(async (container?: Container) => {
    if (container) {
      setContainerInstance(container);
    }
  }, []);

  const options = useMemo(
    () => getVariantOptions(variant, density, color, interactive, lowEnd),
    [variant, density, color, interactive, lowEnd]
  );

  // Graceful degradation: show static gradient if canvas not supported or init failed
  if (!canvasSupported || initFailed) {
    return <StaticGradientFallback />;
  }

  // Show nothing until engine is ready (avoids flicker)
  if (!engineReady) {
    return <StaticGradientFallback />;
  }

  return (
    <Particles
      id={`tsparticles-${variant}`}
      className="absolute inset-0 pointer-events-none"
      particlesLoaded={particlesLoaded}
      options={options}
    />
  );
}

export default ParticleBackground;
