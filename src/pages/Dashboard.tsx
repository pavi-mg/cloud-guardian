import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, AlertTriangle, TrendingUp, DollarSign } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { StatsCard } from '@/components/ui/StatsCard';
import { GlowCard } from '@/components/ui/GlowCard';
import { Badge } from '@/components/ui/Badge';
import { LineChart, BarChart, DonutChart } from '@/components/charts';
import { useAuth } from '@/hooks/useAuth';
import {
  dashboardStats,
  dashboardResourceUsage,
  dashboardServiceCosts,
  dashboardDistribution,
  dashboardActivity,
} from '@/data/demoData';
import type { DataPoint, ActivityItem, BadgeSeverity } from '@/types';

// --- Skeleton Shimmer Component ---

function SkeletonShimmer({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gradient-to-r from-white/5 via-white/10 to-white/5 bg-[length:200%_100%] ${className}`}
      style={{ animation: 'shimmer 1.5s infinite' }}
      aria-label="Loading"
    />
  );
}

function StatsCardSkeleton() {
  return (
    <div className="rounded-xl border border-white/10 backdrop-blur-[12px] bg-white/[0.05] p-6">
      <div className="flex items-start justify-between">
        <SkeletonShimmer className="w-12 h-12 rounded-lg" />
        <SkeletonShimmer className="w-16 h-5 rounded" />
      </div>
      <SkeletonShimmer className="mt-4 w-24 h-8 rounded" />
      <SkeletonShimmer className="mt-2 w-32 h-4 rounded" />
    </div>
  );
}

function ChartSkeleton({ height = 'h-[300px]' }: { height?: string }) {
  return (
    <div className="rounded-xl border border-white/10 backdrop-blur-[12px] bg-white/[0.05] p-6">
      <SkeletonShimmer className="w-40 h-5 mb-4 rounded" />
      <SkeletonShimmer className={`w-full ${height} rounded-lg`} />
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="rounded-xl border border-white/10 backdrop-blur-[12px] bg-white/[0.05] p-6">
      <SkeletonShimmer className="w-32 h-5 mb-4 rounded" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <SkeletonShimmer className="w-16 h-5 rounded-full" />
            <SkeletonShimmer className="flex-1 h-4 rounded" />
            <SkeletonShimmer className="w-24 h-4 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Empty State Component ---

function EmptyState({ message = 'No data available' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
      <svg
        className="w-12 h-12 mb-3 opacity-40"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
        />
      </svg>
      <p className="text-sm">{message}</p>
    </div>
  );
}

// --- Helper: format resource usage data for LineChart ---

function formatResourceUsageForChart(
  data: typeof dashboardResourceUsage
): DataPoint[] {
  if (!data || data.length === 0) return [];
  return data.map((point, index) => ({
    name: `${index}h`,
    cpu: point.cpu,
    memory: point.memory,
    network: point.network,
    disk: point.disk,
  }));
}

// --- Helper: format service costs for BarChart ---

function formatCostsForChart(
  data: typeof dashboardServiceCosts
): DataPoint[] {
  if (!data || data.length === 0) return [];
  return data.map((item) => ({
    name: item.service,
    cost: item.cost,
  }));
}

// --- Helper: format distribution for DonutChart ---

function formatDistributionForChart(
  data: typeof dashboardDistribution
): DataPoint[] {
  if (!data || data.length === 0) return [];
  return data.map((item) => ({
    name: item.category,
    value: item.count,
    color: item.color,
  }));
}

// --- Helper: format timestamp ---

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
}

// --- Helper: get activity type label ---

function getActivityTypeLabel(type: ActivityItem['type']): string {
  switch (type) {
    case 'alert':
      return 'Alert';
    case 'deploy':
      return 'Deploy';
    case 'scale':
      return 'Scale';
    case 'config':
      return 'Config';
    default:
      return type;
  }
}

// --- Helper: get severity for badge ---

function getActivitySeverity(item: ActivityItem): BadgeSeverity {
  return item.severity ?? 'info';
}

// --- Main Dashboard Component ---

export default function Dashboard() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  // Data state — using demo data (setters available for future real data integration)
  const stats = dashboardStats;
  const resourceUsage = dashboardResourceUsage;
  const serviceCosts = dashboardServiceCosts;
  const distribution = dashboardDistribution;
  const activity = dashboardActivity;

  // Simulate data loading with skeleton states
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const hasResourceData = resourceUsage && resourceUsage.length > 0;
  const hasCostData = serviceCosts && serviceCosts.length > 0;
  const hasDistributionData = distribution && distribution.length > 0;
  const hasActivityData = activity && activity.length > 0;

  const lineChartData = formatResourceUsageForChart(resourceUsage);
  const barChartData = formatCostsForChart(serviceCosts);
  const donutChartData = formatDistributionForChart(distribution);

  // Stats card config
  const statsCards = [
    {
      title: 'Total Resources',
      value: stats?.totalResources ?? 0,
      icon: Shield,
      glowColor: 'blue' as const,
    },
    {
      title: 'Active Alerts',
      value: stats?.activeAlerts ?? 0,
      icon: AlertTriangle,
      glowColor: 'purple' as const,
    },
    {
      title: 'Uptime',
      value: stats?.uptimePercentage ?? 0,
      suffix: '%',
      icon: TrendingUp,
      glowColor: 'cyan' as const,
    },
    {
      title: 'Cost Savings',
      value: stats?.costSavings ?? 0,
      prefix: '$',
      icon: DollarSign,
      glowColor: 'green' as const,
    },
  ];

  return (
    <MainLayout>
      {/* Full-width wrapper that spans the MainLayout grid */}
      <div className="col-span-1 md:col-span-2 lg:col-span-4 space-y-6">
        <PageWrapper animationVariant="slideUp">
          {/* Welcome Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <h1 className="text-2xl font-bold text-white">
              Welcome back{user?.name ? `, ${user.name}` : ''}
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Here&apos;s an overview of your cloud infrastructure
            </p>
          </motion.div>

          {/* Stats Cards Row */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <StatsCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {statsCards.map((stat, index) => (
                <StatsCard
                  key={stat.title}
                  title={stat.title}
                  value={stat.value}
                  suffix={stat.suffix}
                  prefix={stat.prefix}
                  icon={stat.icon}
                  glowColor={stat.glowColor}
                  delay={index * 0.1}
                />
              ))}
            </div>
          )}

          {/* Charts Row */}
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              <ChartSkeleton />
              <ChartSkeleton />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
              {/* Resource Usage Line Chart */}
              <GlowCard glowColor="blue" className="p-6">
                <h2 className="text-lg font-semibold text-white mb-4">
                  Resource Usage (24h)
                </h2>
                {hasResourceData ? (
                  <LineChart
                    data={lineChartData}
                    lines={[
                      { dataKey: 'cpu', color: '#3b82f6', label: 'CPU %' },
                      { dataKey: 'memory', color: '#8b5cf6', label: 'Memory %' },
                      { dataKey: 'network', color: '#06b6d4', label: 'Network Mbps' },
                      { dataKey: 'disk', color: '#10b981', label: 'Disk %' },
                    ]}
                    height={260}
                  />
                ) : (
                  <EmptyState message="No data available" />
                )}
              </GlowCard>

              {/* Cost Breakdown Bar Chart */}
              <GlowCard glowColor="purple" className="p-6">
                <h2 className="text-lg font-semibold text-white mb-4">
                  Cost Breakdown
                </h2>
                {hasCostData ? (
                  <BarChart
                    data={barChartData}
                    bars={[{ dataKey: 'cost', color: '#8b5cf6', label: 'Cost ($)' }]}
                    height={260}
                  />
                ) : (
                  <EmptyState message="No data available" />
                )}
              </GlowCard>
            </div>
          )}

          {/* Distribution + Activity Row */}
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <ChartSkeleton height="h-[260px]" />
              <div className="lg:col-span-2">
                <ActivitySkeleton />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Resource Distribution Donut Chart */}
              <GlowCard glowColor="cyan" className="p-6">
                <h2 className="text-lg font-semibold text-white mb-4">
                  Resource Distribution
                </h2>
                {hasDistributionData ? (
                  <>
                    <DonutChart
                      data={donutChartData}
                      height={200}
                      innerRadius={50}
                      outerRadius={80}
                    />
                    {/* Legend */}
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {distribution.map((item) => (
                        <div key={item.category} className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full flex-shrink-0"
                            style={{ backgroundColor: item.color }}
                            aria-hidden="true"
                          />
                          <span className="text-xs text-gray-400 truncate">
                            {item.category} ({item.count})
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <EmptyState message="No data available" />
                )}
              </GlowCard>

              {/* Activity Feed */}
              <div className="lg:col-span-2">
                <GlowCard glowColor="green" className="p-6 h-full">
                  <h2 className="text-lg font-semibold text-white mb-4">
                    Recent Activity
                  </h2>
                  {hasActivityData ? (
                    <div className="space-y-3 max-h-[360px] overflow-y-auto pr-2">
                      {activity.slice(0, 20).map((item, index) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.3,
                            delay: index * 0.05,
                          }}
                          className="flex items-center gap-3 py-2 border-b border-white/5 last:border-b-0"
                        >
                          <Badge severity={getActivitySeverity(item)}>
                            {getActivityTypeLabel(item.type)}
                          </Badge>
                          <p className="flex-1 text-sm text-gray-300 truncate">
                            {item.message}
                          </p>
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            {formatTimestamp(item.timestamp)}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState message="No data available" />
                  )}
                </GlowCard>
              </div>
            </div>
          )}
        </PageWrapper>
      </div>
    </MainLayout>
  );
}
