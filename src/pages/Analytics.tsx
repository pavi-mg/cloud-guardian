import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { GlowCard } from '@/components/ui/GlowCard';
import { BarChart } from '@/components/charts/BarChart';
import {
  analyticsKPICards,
  analyticsHeatmapData,
  analyticsComparisonData,
} from '@/data/demoData';
import type { KPICard, HeatmapCell } from '@/types';

// --- Date Range Types ---

type DateRangePreset = '7d' | '30d' | '90d' | 'custom';

// --- Sparkline Mini-Chart ---

function Sparkline({ data, color = '#3b82f6' }: { data: number[]; color?: string }) {
  if (!data || data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 80;
  const height = 32;
  const padding = 2;

  const points = data.map((value, index) => {
    const x = padding + (index / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - ((value - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  });

  const pathD = `M ${points.join(' L ')}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden="true"
    >
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 3px ${color})` }}
      />
    </svg>
  );
}

// --- KPI Card Component ---

function KPICardItem({ card, index }: { card: KPICard; index: number }) {
  const isPositiveTrend =
    (card.trend.direction === 'down' && card.title.includes('Error')) ||
    (card.trend.direction === 'down' && card.title.includes('Cost')) ||
    (card.trend.direction === 'down' && card.title.includes('Response')) ||
    (card.trend.direction === 'up' && card.title.includes('Request'));

  const trendColor = isPositiveTrend ? 'text-green-400' : 'text-red-400';
  const sparklineColor = isPositiveTrend ? '#10b981' : '#3b82f6';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <GlowCard glowColor="blue" className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">{card.title}</p>
            <p className="text-2xl font-bold text-white mt-1">
              {card.unit === '$' && '$'}
              {card.value}
              {card.unit !== '$' && <span className="text-sm text-gray-400 ml-1">{card.unit}</span>}
            </p>
          </div>
          <Sparkline data={card.sparklineData} color={sparklineColor} />
        </div>
        <div className={`flex items-center gap-1 mt-3 ${trendColor}`}>
          {card.trend.direction === 'up' ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" />
          )}
          <span className="text-xs font-medium">{card.trend.value}%</span>
          <span className="text-xs text-gray-500 ml-1">vs previous period</span>
        </div>
      </GlowCard>
    </motion.div>
  );
}

// --- Heatmap Component ---

function Heatmap({ data }: { data: HeatmapCell[] }) {
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxValue = Math.max(...data.map((c) => c.value), 1);

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[600px]">
        {/* Hour labels */}
        <div className="flex ml-10 mb-1">
          {Array.from({ length: 24 }, (_, h) => (
            <div
              key={h}
              className="flex-1 text-center text-[10px] text-gray-500"
            >
              {h % 3 === 0 ? `${h}:00` : ''}
            </div>
          ))}
        </div>

        {/* Grid rows */}
        {dayLabels.map((day, dayIndex) => (
          <div key={day} className="flex items-center gap-1 mb-1">
            <span className="w-9 text-xs text-gray-400 text-right shrink-0">{day}</span>
            <div className="flex-1 grid grid-cols-24 gap-[2px]" style={{ gridTemplateColumns: 'repeat(24, 1fr)' }}>
              {Array.from({ length: 24 }, (_, hour) => {
                const cell = data.find((c) => c.day === dayIndex && c.hour === hour);
                const value = cell?.value ?? 0;
                const opacity = value / maxValue;
                return (
                  <div
                    key={hour}
                    className="aspect-square rounded-sm cursor-default"
                    style={{
                      backgroundColor: `rgba(59, 130, 246, ${opacity})`,
                      minWidth: '12px',
                      minHeight: '12px',
                    }}
                    title={`${day} ${hour}:00 — ${value} events`}
                    aria-label={`${day} ${hour}:00, ${value} events`}
                  />
                );
              })}
            </div>
          </div>
        ))}

        {/* Legend */}
        <div className="flex items-center justify-end gap-2 mt-3 mr-1">
          <span className="text-[10px] text-gray-500">Less</span>
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((op) => (
            <div
              key={op}
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: `rgba(59, 130, 246, ${op})` }}
            />
          ))}
          <span className="text-[10px] text-gray-500">More</span>
        </div>
      </div>
    </div>
  );
}

// --- Comparison View Component ---

function ComparisonView({
  comparisonData,
  metric,
}: {
  comparisonData: typeof analyticsComparisonData;
  metric: 'requests' | 'errors' | 'latency';
}) {
  const currentTotal = comparisonData.current.reduce(
    (sum, d) => sum + (d[metric] as number),
    0
  );
  const previousTotal = comparisonData.previous.reduce(
    (sum, d) => sum + (d[metric] as number),
    0
  );
  const changePercent =
    previousTotal > 0
      ? (((currentTotal - previousTotal) / previousTotal) * 100).toFixed(1)
      : '0';
  const isIncrease = currentTotal > previousTotal;

  const metricLabels: Record<string, string> = {
    requests: 'Requests',
    errors: 'Errors',
    latency: 'Latency (ms)',
  };

  const metricColors: Record<string, { current: string; previous: string }> = {
    requests: { current: '#3b82f6', previous: '#3b82f680' },
    errors: { current: '#ef4444', previous: '#ef444480' },
    latency: { current: '#06b6d4', previous: '#06b6d480' },
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-300">{metricLabels[metric]}</h3>
        <div
          className={`flex items-center gap-1 text-xs ${
            metric === 'errors' || metric === 'latency'
              ? isIncrease
                ? 'text-red-400'
                : 'text-green-400'
              : isIncrease
              ? 'text-green-400'
              : 'text-red-400'
          }`}
        >
          {isIncrease ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
          <span>{Math.abs(Number(changePercent))}%</span>
        </div>
      </div>
      <BarChart
        data={comparisonData.current.map((d, i) => ({
          name: d.name,
          current: d[metric] as number,
          previous: (comparisonData.previous[i]?.[metric] as number) ?? 0,
        }))}
        bars={[
          { dataKey: 'current', color: metricColors[metric].current, label: 'Current' },
          { dataKey: 'previous', color: metricColors[metric].previous, label: 'Previous' },
        ]}
        height={180}
      />
    </div>
  );
}

// --- Date Range Selector ---

function DateRangeSelector({
  selected,
  onSelect,
}: {
  selected: DateRangePreset;
  onSelect: (preset: DateRangePreset) => void;
}) {
  const presets: { value: DateRangePreset; label: string }[] = [
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: 'custom', label: 'Custom' },
  ];

  return (
    <div className="flex items-center gap-2">
      <Calendar className="w-4 h-4 text-gray-400" />
      <div className="flex rounded-lg border border-white/10 overflow-hidden">
        {presets.map((preset) => (
          <button
            key={preset.value}
            onClick={() => onSelect(preset.value)}
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${
              selected === preset.value
                ? 'bg-accent-blue/20 text-accent-blue border-accent-blue/30'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            aria-pressed={selected === preset.value}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// --- Main Analytics Component ---

export default function Analytics() {
  const [dateRange, setDateRange] = useState<DateRangePreset>('7d');

  // Simulated data scaling based on date range
  // In a real app, this would fetch different data; here we scale to simulate different periods
  const scaledComparisonData = useMemo(() => {
    const scale =
      dateRange === '7d' ? 1 : dateRange === '30d' ? 4.3 : dateRange === '90d' ? 12.9 : 1;

    return {
      current: analyticsComparisonData.current.map((d) => ({
        ...d,
        requests: Math.round((d.requests as number) * scale),
        errors: Math.round((d.errors as number) * scale),
        latency: d.latency as number,
      })),
      previous: analyticsComparisonData.previous.map((d) => ({
        ...d,
        requests: Math.round((d.requests as number) * scale),
        errors: Math.round((d.errors as number) * scale),
        latency: d.latency as number,
      })),
      changePercent: analyticsComparisonData.changePercent,
    };
  }, [dateRange]);

  const scaledKPICards = useMemo(() => {
    const scale =
      dateRange === '7d' ? 1 : dateRange === '30d' ? 4.3 : dateRange === '90d' ? 12.9 : 1;

    return analyticsKPICards.map((card) => {
      if (card.title === 'Avg Response Time' || card.title === 'Error Rate') {
        return card; // These don't scale with time range
      }
      return {
        ...card,
        value: Math.round(card.value * scale * 10) / 10,
      };
    });
  }, [dateRange]);

  return (
    <MainLayout>
      <div className="col-span-1 md:col-span-2 lg:col-span-4 space-y-6">
        <PageWrapper animationVariant="slideUp">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
          >
            <div>
              <h1 className="text-2xl font-bold text-white">Analytics</h1>
              <p className="text-gray-400 text-sm mt-1">
                Performance metrics and trend analysis
              </p>
            </div>
            <DateRangeSelector selected={dateRange} onSelect={setDateRange} />
          </motion.div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {scaledKPICards.map((card, index) => (
              <KPICardItem key={card.id} card={card} index={index} />
            ))}
          </div>

          {/* Comparison Views */}
          <GlowCard glowColor="purple" className="p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">
                Period Comparison
              </h2>
              <span className="text-xs text-gray-400">
                Current vs Previous Period
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ComparisonView
                comparisonData={scaledComparisonData}
                metric="requests"
              />
              <ComparisonView
                comparisonData={scaledComparisonData}
                metric="errors"
              />
              <ComparisonView
                comparisonData={scaledComparisonData}
                metric="latency"
              />
            </div>
          </GlowCard>

          {/* Heatmap */}
          <GlowCard glowColor="cyan" className="p-6">
            <h2 className="text-lg font-semibold text-white mb-1">
              Activity Heatmap
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              Request intensity by day and hour
            </p>
            <Heatmap data={analyticsHeatmapData} />
          </GlowCard>
        </PageWrapper>
      </div>
    </MainLayout>
  );
}
