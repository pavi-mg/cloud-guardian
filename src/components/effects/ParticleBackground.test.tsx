import { render, cleanup, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock @tsparticles/react and @tsparticles/slim before importing the component
const mockDestroy = vi.fn();

vi.mock('@tsparticles/react', () => ({
  initParticlesEngine: vi.fn(async (cb) => {
    await cb({});
  }),
  default: ({ id, className, particlesLoaded }: any) => {
    // Simulate the loaded callback synchronously during render for testing
    if (particlesLoaded) {
      setTimeout(() => particlesLoaded({ destroy: mockDestroy }), 0);
    }
    return <div data-testid={id} className={className} />;
  },
  Particles: ({ id, className, particlesLoaded }: any) => {
    if (particlesLoaded) {
      setTimeout(() => particlesLoaded({ destroy: mockDestroy }), 0);
    }
    return <div data-testid={id} className={className} />;
  },
}));

vi.mock('@tsparticles/slim', () => ({
  loadSlim: vi.fn(async () => {}),
}));

import { ParticleBackground } from './ParticleBackground';

describe('ParticleBackground', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock canvas support for jsdom which doesn't have getContext
    vi.spyOn(document, 'createElement').mockImplementation(
      ((origFn) => {
        return function (tagName: string) {
          const el = origFn.call(document, tagName);
          if (tagName === 'canvas') {
            (el as any).getContext = () => ({});
          }
          return el;
        };
      })(Document.prototype.createElement)
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders the particles component for lightning variant', async () => {
    let container: HTMLElement;
    await act(async () => {
      const result = render(<ParticleBackground variant="lightning" />);
      container = result.container;
    });
    expect(container!.querySelector('[data-testid="tsparticles-lightning"]')).toBeTruthy();
  });

  it('renders the particles component for stars variant', async () => {
    let container: HTMLElement;
    await act(async () => {
      const result = render(<ParticleBackground variant="stars" />);
      container = result.container;
    });
    expect(container!.querySelector('[data-testid="tsparticles-stars"]')).toBeTruthy();
  });

  it('renders the particles component for network variant', async () => {
    let container: HTMLElement;
    await act(async () => {
      const result = render(<ParticleBackground variant="network" />);
      container = result.container;
    });
    expect(container!.querySelector('[data-testid="tsparticles-network"]')).toBeTruthy();
  });

  it('renders the particles component for snow variant', async () => {
    let container: HTMLElement;
    await act(async () => {
      const result = render(<ParticleBackground variant="snow" />);
      container = result.container;
    });
    expect(container!.querySelector('[data-testid="tsparticles-snow"]')).toBeTruthy();
  });

  it('renders with pointer-events-none class', async () => {
    let container: HTMLElement;
    await act(async () => {
      const result = render(<ParticleBackground variant="lightning" />);
      container = result.container;
    });
    const el = container!.querySelector('[data-testid="tsparticles-lightning"]') as HTMLElement;
    expect(el.className).toContain('pointer-events-none');
  });

  it('renders static gradient fallback when canvas is not supported', async () => {
    vi.restoreAllMocks();
    // Override so canvas has no getContext
    vi.spyOn(document, 'createElement').mockImplementation(
      ((origFn) => {
        return function (tagName: string) {
          const el = origFn.call(document, tagName);
          if (tagName === 'canvas') {
            (el as any).getContext = null;
          }
          return el;
        };
      })(Document.prototype.createElement)
    );

    let container: HTMLElement;
    await act(async () => {
      const result = render(<ParticleBackground variant="lightning" />);
      container = result.container;
    });
    // Should render fallback gradient div, not particles
    const fallback = container!.firstChild as HTMLElement;
    expect(fallback).toBeTruthy();
    expect(fallback.getAttribute('aria-hidden')).toBe('true');
    expect(container!.querySelector('[data-testid="tsparticles-lightning"]')).toBeNull();
  });

  it('uses different density values without error', async () => {
    let containerLow: HTMLElement;
    let containerHigh: HTMLElement;
    await act(async () => {
      const result = render(<ParticleBackground variant="stars" density="low" />);
      containerLow = result.container;
    });
    expect(containerLow!.querySelector('[data-testid="tsparticles-stars"]')).toBeTruthy();

    cleanup();

    await act(async () => {
      const result = render(<ParticleBackground variant="stars" density="high" />);
      containerHigh = result.container;
    });
    expect(containerHigh!.querySelector('[data-testid="tsparticles-stars"]')).toBeTruthy();
  });

  it('uses provided color prop', async () => {
    let container: HTMLElement;
    await act(async () => {
      const result = render(<ParticleBackground variant="network" color="#ff00ff" />);
      container = result.container;
    });
    expect(container!.querySelector('[data-testid="tsparticles-network"]')).toBeTruthy();
  });

  it('cleans up container on unmount', async () => {
    vi.useFakeTimers();

    let unmountFn: () => void;
    await act(async () => {
      const { unmount } = render(<ParticleBackground variant="lightning" />);
      unmountFn = unmount;
    });

    // Let the particlesLoaded setTimeout fire
    await act(async () => {
      vi.runAllTimers();
    });

    act(() => {
      unmountFn();
    });

    expect(mockDestroy).toHaveBeenCalled();

    vi.useRealTimers();
  });
});
