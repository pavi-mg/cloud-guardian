import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Gauge } from './Gauge';

describe('Gauge', () => {
  it('renders with value and unit in the center', () => {
    render(
      <Gauge value={73} maxValue={100} label="CPU Usage" unit="%" animated={false} />
    );
    expect(screen.getByText('73')).toBeInTheDocument();
    expect(screen.getByText('%')).toBeInTheDocument();
  });

  it('renders the label below the gauge', () => {
    render(
      <Gauge value={50} maxValue={100} label="Memory" unit="GB" animated={false} />
    );
    expect(screen.getByText('Memory')).toBeInTheDocument();
  });

  it('has correct aria attributes for accessibility', () => {
    render(
      <Gauge value={45} maxValue={100} label="Network" unit="Mbps" animated={false} />
    );
    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuenow', '45');
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '100');
  });

  it('clamps value to maxValue when value exceeds max', () => {
    render(
      <Gauge value={150} maxValue={100} label="Test" unit="%" animated={false} />
    );
    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuenow', '100');
  });

  it('clamps value to 0 when value is negative', () => {
    render(
      <Gauge value={-10} maxValue={100} label="Test" unit="%" animated={false} />
    );
    const meter = screen.getByRole('meter');
    expect(meter).toHaveAttribute('aria-valuenow', '0');
  });

  it('renders SVG with background and foreground arcs', () => {
    const { container } = render(
      <Gauge value={50} maxValue={100} label="Test" unit="%" animated={false} />
    );
    const paths = container.querySelectorAll('path');
    expect(paths.length).toBe(2); // background + foreground arc
  });

  it('applies green color when value is below warning threshold', () => {
    const { container } = render(
      <Gauge
        value={30}
        maxValue={100}
        label="CPU"
        unit="%"
        thresholds={{ warning: 70, critical: 85 }}
        animated={false}
      />
    );
    const foregroundPath = container.querySelectorAll('path')[1];
    expect(foregroundPath).toHaveAttribute('stroke', '#10b981');
  });

  it('applies amber color when value is at warning threshold', () => {
    const { container } = render(
      <Gauge
        value={70}
        maxValue={100}
        label="CPU"
        unit="%"
        thresholds={{ warning: 70, critical: 85 }}
        animated={false}
      />
    );
    const foregroundPath = container.querySelectorAll('path')[1];
    expect(foregroundPath).toHaveAttribute('stroke', '#f59e0b');
  });

  it('applies amber color when value is between warning and critical', () => {
    const { container } = render(
      <Gauge
        value={75}
        maxValue={100}
        label="CPU"
        unit="%"
        thresholds={{ warning: 70, critical: 85 }}
        animated={false}
      />
    );
    const foregroundPath = container.querySelectorAll('path')[1];
    expect(foregroundPath).toHaveAttribute('stroke', '#f59e0b');
  });

  it('applies red color when value is at critical threshold', () => {
    const { container } = render(
      <Gauge
        value={85}
        maxValue={100}
        label="Disk"
        unit="%"
        thresholds={{ warning: 70, critical: 85 }}
        animated={false}
      />
    );
    const foregroundPath = container.querySelectorAll('path')[1];
    expect(foregroundPath).toHaveAttribute('stroke', '#ef4444');
  });

  it('applies red color when value is above critical threshold', () => {
    const { container } = render(
      <Gauge
        value={95}
        maxValue={100}
        label="Disk"
        unit="%"
        thresholds={{ warning: 70, critical: 85 }}
        animated={false}
      />
    );
    const foregroundPath = container.querySelectorAll('path')[1];
    expect(foregroundPath).toHaveAttribute('stroke', '#ef4444');
  });

  it('renders at small size (100px)', () => {
    const { container } = render(
      <Gauge value={50} maxValue={100} label="Test" unit="%" size="sm" animated={false} />
    );
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '100');
    expect(svg).toHaveAttribute('height', '100');
  });

  it('renders at medium size (150px) by default', () => {
    const { container } = render(
      <Gauge value={50} maxValue={100} label="Test" unit="%" animated={false} />
    );
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '150');
    expect(svg).toHaveAttribute('height', '150');
  });

  it('renders at large size (200px)', () => {
    const { container } = render(
      <Gauge value={50} maxValue={100} label="Test" unit="%" size="lg" animated={false} />
    );
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '200');
    expect(svg).toHaveAttribute('height', '200');
  });

  it('displays decimal values correctly', () => {
    render(
      <Gauge value={8.2} maxValue={16} label="Memory" unit="GB" animated={false} />
    );
    expect(screen.getByText('8.2')).toBeInTheDocument();
  });

  it('defaults to green when no thresholds are provided', () => {
    const { container } = render(
      <Gauge value={90} maxValue={100} label="Test" unit="%" animated={false} />
    );
    const foregroundPath = container.querySelectorAll('path')[1];
    expect(foregroundPath).toHaveAttribute('stroke', '#10b981');
  });
});
