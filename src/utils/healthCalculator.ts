import type { MetricGauge } from '@/types';

export type OverallHealth = 'healthy' | 'warning' | 'critical';

/**
 * Calculates overall health status from a set of metric gauges using worst-case escalation.
 *
 * - Returns 'critical' if any metric has status 'critical'
 * - Returns 'warning' if no metric is critical but any has status 'warning'
 * - Returns 'healthy' only when all metrics have status 'healthy'
 *
 * The status reflects the WORST metric (most severe wins).
 * Status only escalates (healthy → warning → critical), never de-escalates.
 */
export function calculateHealthStatus(metrics: MetricGauge[]): OverallHealth {
  let worstStatus: OverallHealth = 'healthy';

  for (const metric of metrics) {
    if (metric.status === 'critical') {
      return 'critical';
    }
    if (metric.status === 'warning') {
      worstStatus = 'warning';
    }
  }

  return worstStatus;
}
