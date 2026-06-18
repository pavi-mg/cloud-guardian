import { motion } from 'framer-motion';
import { Activity, AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { Gauge } from '@/components/charts/Gauge';
import { Badge } from '@/components/ui/Badge';
import { GlowCard } from '@/components/ui/GlowCard';
import { calculateHealthStatus } from '@/utils/healthCalculator';
import {
  monitoringGauges,
  monitoringServices,
  monitoringAlerts,
} from '@/data/demoData';
import { cn } from '@/utils/cn';
import type { OverallHealth } from '@/utils/healthCalculator';

const statusColors: Record<string, string> = {
  operational: 'text-accent-green',
  degraded: 'text-accent-amber',
  outage: 'text-accent-red',
};

const statusIcons: Record<string, React.ReactNode> = {
  operational: <CheckCircle className="w-4 h-4 text-accent-green" />,
  degraded: <AlertTriangle className="w-4 h-4 text-accent-amber" />,
  outage: <XCircle className="w-4 h-4 text-accent-red" />,
};

const healthConfig: Record<OverallHealth, { label: string; color: string; icon: React.ReactNode }> = {
  healthy: {
    label: 'All Systems Healthy',
    color: 'text-accent-green',
    icon: <CheckCircle className="w-6 h-6 text-accent-green" />,
  },
  warning: {
    label: 'Warning — Some Metrics Elevated',
    color: 'text-accent-amber',
    icon: <AlertTriangle className="w-6 h-6 text-accent-amber" />,
  },
  critical: {
    label: 'Critical — Immediate Attention Required',
    color: 'text-accent-red',
    icon: <XCircle className="w-6 h-6 text-accent-red" />,
  },
};

export default function Monitoring() {
  const hasGaugeData = monitoringGauges.length > 0;
  const hasServiceData = monitoringServices.length > 0;
  const hasAlertData = monitoringAlerts.length > 0;

  const overallHealth = hasGaugeData
    ? calculateHealthStatus(monitoringGauges)
    : null;

  return (
    <MainLayout>
      <PageWrapper className="col-span-full">
        <div className="space-y-8">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Monitoring</h1>
              <p className="text-gray-400 mt-1">
                Real-time infrastructure health and performance metrics
              </p>
            </div>
          </div>

          {/* Overall Health Status */}
          {overallHealth && (
            <GlowCard
              glowColor={
                overallHealth === 'critical'
                  ? 'red'
                  : overallHealth === 'warning'
                  ? 'purple'
                  : 'green'
              }
              className="p-4"
            >
              <div className="flex items-center gap-3">
                {healthConfig[overallHealth].icon}
                <div>
                  <p className="text-sm text-gray-400">Overall Health</p>
                  <p className={cn('text-lg font-semibold', healthConfig[overallHealth].color)}>
                    {healthConfig[overallHealth].label}
                  </p>
                </div>
              </div>
            </GlowCard>
          )}

          {/* Metric Gauges */}
          {hasGaugeData ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <h2 className="text-xl font-semibold text-white mb-4">
                Resource Metrics
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {monitoringGauges.map((metric) => (
                  <GlowCard
                    key={metric.id}
                    glowColor={
                      metric.status === 'critical'
                        ? 'red'
                        : metric.status === 'warning'
                        ? 'purple'
                        : 'cyan'
                    }
                    className="p-6 flex justify-center"
                  >
                    <Gauge
                      value={metric.value}
                      maxValue={metric.maxValue}
                      label={metric.label}
                      unit={metric.unit}
                      thresholds={{ warning: 70, critical: 85 }}
                      animated
                    />
                  </GlowCard>
                ))}
              </div>
            </motion.div>
          ) : (
            <GlowCard className="p-8">
              <div className="flex flex-col items-center justify-center text-center">
                <Info className="w-12 h-12 text-gray-500 mb-3" />
                <p className="text-gray-400 text-lg">No data available</p>
              </div>
            </GlowCard>
          )}

          {/* Service Health Table */}
          {hasServiceData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <h2 className="text-xl font-semibold text-white mb-4">
                Service Health
              </h2>
              <GlowCard glowColor="blue" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="px-4 py-3 text-sm font-medium text-gray-400">
                          Service
                        </th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-400">
                          Status
                        </th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-400">
                          Uptime
                        </th>
                        <th className="px-4 py-3 text-sm font-medium text-gray-400">
                          Response Time
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {monitoringServices.map((service) => (
                        <tr
                          key={service.id}
                          className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="px-4 py-3 text-sm text-white font-medium">
                            {service.name}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {statusIcons[service.status]}
                              <span
                                className={cn(
                                  'text-sm capitalize',
                                  statusColors[service.status]
                                )}
                              >
                                {service.status}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-300">
                            {service.uptime.toFixed(2)}%
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-300">
                            {service.responseTime} ms
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlowCard>
            </motion.div>
          )}

          {/* Alert Events */}
          {hasAlertData ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <h2 className="text-xl font-semibold text-white mb-4">
                Recent Alerts
              </h2>
              <div className="space-y-3">
                {monitoringAlerts.map((alert) => (
                  <GlowCard
                    key={alert.id}
                    glowColor={
                      alert.severity === 'critical'
                        ? 'red'
                        : alert.severity === 'warning'
                        ? 'purple'
                        : 'blue'
                    }
                    className="p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0">
                        <Activity className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm text-white truncate">
                            {alert.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {alert.service} •{' '}
                            {new Date(alert.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge severity={alert.severity} pulse={!alert.resolved}>
                          {alert.severity}
                        </Badge>
                        {alert.resolved && (
                          <span className="text-xs text-gray-500">Resolved</span>
                        )}
                      </div>
                    </div>
                  </GlowCard>
                ))}
              </div>
            </motion.div>
          ) : (
            <GlowCard className="p-8">
              <div className="flex flex-col items-center justify-center text-center">
                <Info className="w-12 h-12 text-gray-500 mb-3" />
                <p className="text-gray-400 text-lg">No data available</p>
              </div>
            </GlowCard>
          )}
        </div>
      </PageWrapper>
    </MainLayout>
  );
}
