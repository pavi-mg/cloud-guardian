import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Shield, AlertTriangle, DollarSign } from 'lucide-react';
import { StatsCard } from './StatsCard';

// Mock useCountUp to return the target value immediately in tests
vi.mock('@/hooks/useCountUp', () => ({
  useCountUp: (target: number) => target,
}));

describe('StatsCard', () => {
  it('renders the title', () => {
    render(
      <StatsCard
        title="Total Resources"
        value={1247}
        icon={Shield}
        glowColor="blue"
      />
    );
    expect(screen.getByText('Total Resources')).toBeInTheDocument();
  });

  it('renders the animated value', () => {
    render(
      <StatsCard
        title="Active Alerts"
        value={23}
        icon={AlertTriangle}
        glowColor="purple"
      />
    );
    expect(screen.getByText('23')).toBeInTheDocument();
  });

  it('renders prefix before value', () => {
    render(
      <StatsCard
        title="Cost Savings"
        value={12400}
        prefix="$"
        icon={DollarSign}
        glowColor="green"
      />
    );
    expect(screen.getByText('$')).toBeInTheDocument();
    expect(screen.getByText('12400')).toBeInTheDocument();
  });

  it('renders suffix after value', () => {
    render(
      <StatsCard
        title="Uptime"
        value={99}
        suffix="%"
        icon={Shield}
        glowColor="cyan"
      />
    );
    expect(screen.getByText('%')).toBeInTheDocument();
    expect(screen.getByText('99')).toBeInTheDocument();
  });

  it('renders trend up indicator', () => {
    render(
      <StatsCard
        title="Resources"
        value={500}
        icon={Shield}
        glowColor="blue"
        trend={{ value: 12, direction: 'up' }}
      />
    );
    expect(screen.getByText('12%')).toBeInTheDocument();
  });

  it('renders trend down indicator', () => {
    render(
      <StatsCard
        title="Alerts"
        value={5}
        icon={AlertTriangle}
        glowColor="purple"
        trend={{ value: 8, direction: 'down' }}
      />
    );
    expect(screen.getByText('8%')).toBeInTheDocument();
  });

  it('does not render trend when not provided', () => {
    const { container } = render(
      <StatsCard
        title="Resources"
        value={100}
        icon={Shield}
        glowColor="blue"
      />
    );
    // No percentage text should appear
    expect(container.querySelector('.text-green-400')).not.toBeInTheDocument();
    expect(container.querySelector('.text-red-400')).not.toBeInTheDocument();
  });

  it('applies green color for upward trend', () => {
    const { container } = render(
      <StatsCard
        title="Resources"
        value={500}
        icon={Shield}
        glowColor="blue"
        trend={{ value: 5, direction: 'up' }}
      />
    );
    const trendEl = container.querySelector('.text-green-400');
    expect(trendEl).toBeInTheDocument();
  });

  it('applies red color for downward trend', () => {
    const { container } = render(
      <StatsCard
        title="Alerts"
        value={10}
        icon={AlertTriangle}
        glowColor="purple"
        trend={{ value: 3, direction: 'down' }}
      />
    );
    const trendEl = container.querySelector('.text-red-400');
    expect(trendEl).toBeInTheDocument();
  });

  it('renders the icon element', () => {
    const { container } = render(
      <StatsCard
        title="Resources"
        value={100}
        icon={Shield}
        glowColor="blue"
      />
    );
    // Lucide icons render as SVG
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });
});
