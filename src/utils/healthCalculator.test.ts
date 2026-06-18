import { describe, it, expect } from 'vitest';
import { calculateHealthStatus } from './healthCalculator';
import type { MetricGauge } from '@/types';

function makeMetric(overrides: Partial<MetricGauge> = {}): MetricGauge {
  return {
    id: 'test',
    label: 'Test Metric',
    value: 50,
    maxValue: 100,
    unit: '%',
    status: 'healthy',
    ...overrides,
  };
}

describe('calculateHealthStatus', () => {
  it('returns "healthy" when all metrics are healthy', () => {
    const metrics = [
      makeMetric({ id: 'cpu', status: 'healthy' }),
      makeMetric({ id: 'memory', status: 'healthy' }),
      makeMetric({ id: 'disk', status: 'healthy' }),
    ];
    expect(calculateHealthStatus(metrics)).toBe('healthy');
  });

  it('returns "warning" when at least one metric is warning and none are critical', () => {
    const metrics = [
      makeMetric({ id: 'cpu', status: 'healthy' }),
      makeMetric({ id: 'memory', status: 'warning' }),
      makeMetric({ id: 'disk', status: 'healthy' }),
    ];
    expect(calculateHealthStatus(metrics)).toBe('warning');
  });

  it('returns "critical" when at least one metric is critical', () => {
    const metrics = [
      makeMetric({ id: 'cpu', status: 'healthy' }),
      makeMetric({ id: 'memory', status: 'warning' }),
      makeMetric({ id: 'disk', status: 'critical' }),
    ];
    expect(calculateHealthStatus(metrics)).toBe('critical');
  });

  it('returns "critical" when all metrics are critical', () => {
    const metrics = [
      makeMetric({ id: 'cpu', status: 'critical' }),
      makeMetric({ id: 'memory', status: 'critical' }),
    ];
    expect(calculateHealthStatus(metrics)).toBe('critical');
  });

  it('returns "warning" when multiple metrics are warning', () => {
    const metrics = [
      makeMetric({ id: 'cpu', status: 'warning' }),
      makeMetric({ id: 'memory', status: 'warning' }),
      makeMetric({ id: 'disk', status: 'healthy' }),
    ];
    expect(calculateHealthStatus(metrics)).toBe('warning');
  });

  it('returns "healthy" for a single healthy metric', () => {
    const metrics = [makeMetric({ status: 'healthy' })];
    expect(calculateHealthStatus(metrics)).toBe('healthy');
  });

  it('returns "critical" for a single critical metric', () => {
    const metrics = [makeMetric({ status: 'critical' })];
    expect(calculateHealthStatus(metrics)).toBe('critical');
  });

  it('returns "warning" for a single warning metric', () => {
    const metrics = [makeMetric({ status: 'warning' })];
    expect(calculateHealthStatus(metrics)).toBe('warning');
  });

  it('short-circuits to critical on first critical metric found', () => {
    const metrics = [
      makeMetric({ id: 'cpu', status: 'critical' }),
      makeMetric({ id: 'memory', status: 'healthy' }),
      makeMetric({ id: 'disk', status: 'warning' }),
    ];
    expect(calculateHealthStatus(metrics)).toBe('critical');
  });
});
