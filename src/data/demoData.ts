import type {
  DataPoint,
  DashboardStats,
  ResourceUsagePoint,
  ServiceCost,
  ResourceDistribution,
  ActivityItem,
  MetricGauge,
  ServiceHealth,
  AlertEvent,
  CloudResource,
  KPICard,
  HeatmapCell,
  ComparisonData,
} from '@/types';

// ============================================================
// Demo Data Generator
// ============================================================

/**
 * Generates demo data for charts and statistics.
 * @param type - The type of data to generate
 * @param count - Number of items to generate (1-1000)
 * @returns Array of data points matching the requested type
 */
export function generateDemoData(
  type: 'timeseries' | 'distribution' | 'costs' | 'activity',
  count: number
): DataPoint[] | ResourceUsagePoint[] | ServiceCost[] | ResourceDistribution[] | ActivityItem[] {
  const clampedCount = Math.max(1, Math.min(1000, Math.floor(count)));

  switch (type) {
    case 'timeseries':
      return generateTimeseries(clampedCount);
    case 'distribution':
      return generateDistribution(clampedCount);
    case 'costs':
      return generateCosts(clampedCount);
    case 'activity':
      return generateActivity(clampedCount);
    default:
      return generateTimeseries(clampedCount);
  }
}

// --- Seeded random for reproducible data ---

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

// --- Metric bounds ---

const METRIC_BOUNDS = {
  cpu: { min: 5, max: 95 },
  memory: { min: 20, max: 90 },
  network: { min: 10, max: 800 },
  disk: { min: 30, max: 95 },
} as const;

// --- Timeseries Generator ---

function generateTimeseries(count: number): ResourceUsagePoint[] {
  const rand = seededRandom(42);
  const now = new Date();
  const intervalMs = (24 * 60 * 60 * 1000) / Math.max(count, 1); // spread over 24h
  const points: ResourceUsagePoint[] = [];

  let cpu = 40 + rand() * 20;
  let memory = 50 + rand() * 15;
  let network = 100 + rand() * 200;
  let disk = 55 + rand() * 10;

  for (let i = 0; i < count; i++) {
    const timestamp = new Date(now.getTime() - (count - 1 - i) * intervalMs);

    // Random walk with bounds
    cpu = clamp(cpu + (rand() - 0.5) * 10, METRIC_BOUNDS.cpu.min, METRIC_BOUNDS.cpu.max);
    memory = clamp(memory + (rand() - 0.5) * 5, METRIC_BOUNDS.memory.min, METRIC_BOUNDS.memory.max);
    network = clamp(network + (rand() - 0.5) * 80, METRIC_BOUNDS.network.min, METRIC_BOUNDS.network.max);
    disk = clamp(disk + (rand() - 0.5) * 3, METRIC_BOUNDS.disk.min, METRIC_BOUNDS.disk.max);

    points.push({
      timestamp: timestamp.toISOString(),
      cpu: round2(cpu),
      memory: round2(memory),
      network: round2(network),
      disk: round2(disk),
    });
  }

  return points;
}

// --- Distribution Generator ---

function generateDistribution(count: number): ResourceDistribution[] {
  const rand = seededRandom(101);
  const categories = ['Compute', 'Storage', 'Network', 'Database', 'Serverless', 'CDN', 'Security', 'ML/AI'];
  const colors = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];
  const items: ResourceDistribution[] = [];

  for (let i = 0; i < count; i++) {
    const catIndex = i % categories.length;
    items.push({
      category: categories[catIndex],
      count: Math.floor(rand() * 150) + 5, // 5–154 range
      color: colors[catIndex],
    });
  }

  return items;
}

// --- Costs Generator ---

function generateCosts(count: number): ServiceCost[] {
  const rand = seededRandom(77);
  const services = [
    'EC2 Compute', 'S3 Storage', 'RDS Database', 'Lambda', 'CloudFront',
    'EKS Cluster', 'DynamoDB', 'ElastiCache', 'API Gateway', 'SQS',
  ];
  const items: ServiceCost[] = [];

  for (let i = 0; i < count; i++) {
    const serviceIndex = i % services.length;
    items.push({
      service: services[serviceIndex],
      cost: round2(rand() * 5000 + 100), // $100 - $5100
      trend: round2((rand() - 0.5) * 30), // -15% to +15%
    });
  }

  return items;
}

// --- Activity Generator ---

function generateActivity(count: number): ActivityItem[] {
  const rand = seededRandom(33);
  const types: ActivityItem['type'][] = ['alert', 'deploy', 'scale', 'config'];
  const severities: ActivityItem['severity'][] = ['info', 'warning', 'critical'];
  const messages = [
    'CPU usage exceeded 90% on prod-api-01',
    'Deployed v2.4.1 to production cluster',
    'Auto-scaled web tier from 3 to 5 instances',
    'Updated security group rules for vpc-main',
    'Memory alert triggered on db-primary',
    'New container image pushed to registry',
    'Load balancer health check failed',
    'SSL certificate renewed for *.cloudguardian.io',
    'Disk usage warning on storage-node-03',
    'Kubernetes pod restart detected in monitoring namespace',
  ];

  const now = new Date();
  const items: ActivityItem[] = [];

  for (let i = 0; i < count; i++) {
    // Timestamps in descending order (most recent first)
    const timestamp = new Date(now.getTime() - i * 15 * 60 * 1000); // 15 min intervals
    items.push({
      id: `act-${String(i + 1).padStart(4, '0')}`,
      type: types[Math.floor(rand() * types.length)],
      message: messages[Math.floor(rand() * messages.length)],
      timestamp: timestamp.toISOString(),
      severity: severities[Math.floor(rand() * severities.length)],
    });
  }

  return items;
}

// --- Utility functions ---

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

// ============================================================
// Fixed Demo Data for Pages
// ============================================================

// --- Dashboard Stats ---

export const dashboardStats: DashboardStats = {
  totalResources: 1247,
  activeAlerts: 23,
  uptimePercentage: 99.7,
  costSavings: 12400,
};

// --- Dashboard Resource Usage (24h timeseries) ---

export const dashboardResourceUsage: ResourceUsagePoint[] = generateTimeseries(24) as ResourceUsagePoint[];

// --- Dashboard Service Costs ---

export const dashboardServiceCosts: ServiceCost[] = [
  { service: 'EC2 Compute', cost: 4250.00, trend: 5.2 },
  { service: 'S3 Storage', cost: 1820.50, trend: -2.1 },
  { service: 'RDS Database', cost: 3100.00, trend: 8.4 },
  { service: 'Lambda', cost: 890.25, trend: -12.3 },
  { service: 'CloudFront', cost: 1450.75, trend: 3.7 },
  { service: 'EKS Cluster', cost: 2680.00, trend: 15.1 },
];

// --- Dashboard Resource Distribution ---

export const dashboardDistribution: ResourceDistribution[] = [
  { category: 'Compute', count: 456, color: '#3b82f6' },
  { category: 'Storage', count: 312, color: '#8b5cf6' },
  { category: 'Network', count: 189, color: '#06b6d4' },
  { category: 'Database', count: 145, color: '#10b981' },
  { category: 'Serverless', count: 98, color: '#f59e0b' },
  { category: 'Other', count: 47, color: '#ef4444' },
];

// --- Dashboard Activity Feed ---

export const dashboardActivity: ActivityItem[] = [
  { id: 'act-001', type: 'alert', message: 'CPU usage exceeded 90% on prod-api-01', timestamp: '2024-11-01T14:30:00Z', severity: 'critical' },
  { id: 'act-002', type: 'deploy', message: 'Deployed v2.4.1 to production cluster', timestamp: '2024-11-01T14:15:00Z', severity: 'info' },
  { id: 'act-003', type: 'scale', message: 'Auto-scaled web tier from 3 to 5 instances', timestamp: '2024-11-01T13:45:00Z', severity: 'info' },
  { id: 'act-004', type: 'config', message: 'Updated security group rules for vpc-main', timestamp: '2024-11-01T13:20:00Z', severity: 'warning' },
  { id: 'act-005', type: 'alert', message: 'Memory alert triggered on db-primary', timestamp: '2024-11-01T12:50:00Z', severity: 'warning' },
  { id: 'act-006', type: 'deploy', message: 'New container image pushed to registry', timestamp: '2024-11-01T12:30:00Z', severity: 'info' },
  { id: 'act-007', type: 'alert', message: 'Load balancer health check failed', timestamp: '2024-11-01T12:00:00Z', severity: 'critical' },
  { id: 'act-008', type: 'config', message: 'SSL certificate renewed for *.cloudguardian.io', timestamp: '2024-11-01T11:30:00Z', severity: 'info' },
  { id: 'act-009', type: 'alert', message: 'Disk usage warning on storage-node-03', timestamp: '2024-11-01T11:00:00Z', severity: 'warning' },
  { id: 'act-010', type: 'scale', message: 'Kubernetes pod restart detected in monitoring namespace', timestamp: '2024-11-01T10:45:00Z', severity: 'warning' },
  { id: 'act-011', type: 'deploy', message: 'Deployed hotfix v2.4.2 to staging', timestamp: '2024-11-01T10:20:00Z', severity: 'info' },
  { id: 'act-012', type: 'config', message: 'Updated auto-scaling policy for web tier', timestamp: '2024-11-01T09:50:00Z', severity: 'info' },
  { id: 'act-013', type: 'alert', message: 'Network latency spike detected in us-east-1', timestamp: '2024-11-01T09:30:00Z', severity: 'warning' },
  { id: 'act-014', type: 'scale', message: 'Scaled down batch processing cluster', timestamp: '2024-11-01T09:00:00Z', severity: 'info' },
  { id: 'act-015', type: 'deploy', message: 'Database migration completed successfully', timestamp: '2024-11-01T08:30:00Z', severity: 'info' },
  { id: 'act-016', type: 'alert', message: 'API response time degradation on /users endpoint', timestamp: '2024-11-01T08:00:00Z', severity: 'warning' },
  { id: 'act-017', type: 'config', message: 'Enabled WAF rules for CloudFront distribution', timestamp: '2024-11-01T07:30:00Z', severity: 'info' },
  { id: 'act-018', type: 'scale', message: 'Auto-scaled cache cluster from 2 to 4 nodes', timestamp: '2024-11-01T07:00:00Z', severity: 'info' },
  { id: 'act-019', type: 'alert', message: 'S3 bucket policy change detected', timestamp: '2024-11-01T06:30:00Z', severity: 'critical' },
  { id: 'act-020', type: 'deploy', message: 'Rolled back v2.3.9 due to error rate increase', timestamp: '2024-11-01T06:00:00Z', severity: 'warning' },
];

// ============================================================
// Monitoring Page Data
// ============================================================

export const monitoringGauges: MetricGauge[] = [
  { id: 'cpu', label: 'CPU Usage', value: 73, maxValue: 100, unit: '%', status: 'warning' },
  { id: 'memory', label: 'Memory', value: 8.2, maxValue: 16, unit: 'GB', status: 'healthy' },
  { id: 'network', label: 'Network I/O', value: 450, maxValue: 1000, unit: 'Mbps', status: 'healthy' },
  { id: 'disk', label: 'Disk Usage', value: 89, maxValue: 100, unit: '%', status: 'critical' },
];

export const monitoringServices: ServiceHealth[] = [
  { id: 'svc-001', name: 'API Gateway', status: 'operational', uptime: 99.98, responseTime: 45, lastIncident: '2024-09-15T10:00:00Z' },
  { id: 'svc-002', name: 'Auth Service', status: 'operational', uptime: 99.95, responseTime: 62 },
  { id: 'svc-003', name: 'Database Cluster', status: 'degraded', uptime: 99.12, responseTime: 180, lastIncident: '2024-10-31T08:00:00Z' },
  { id: 'svc-004', name: 'Cache Layer', status: 'operational', uptime: 99.99, responseTime: 12 },
  { id: 'svc-005', name: 'CDN', status: 'operational', uptime: 99.97, responseTime: 28 },
  { id: 'svc-006', name: 'Storage Service', status: 'operational', uptime: 99.90, responseTime: 95 },
  { id: 'svc-007', name: 'Message Queue', status: 'outage', uptime: 97.50, responseTime: 5000, lastIncident: '2024-11-01T12:00:00Z' },
  { id: 'svc-008', name: 'Search Index', status: 'operational', uptime: 99.85, responseTime: 78 },
];

export const monitoringAlerts: AlertEvent[] = [
  { id: 'alert-001', severity: 'critical', message: 'Message Queue service is unresponsive', service: 'Message Queue', timestamp: '2024-11-01T12:00:00Z', resolved: false },
  { id: 'alert-002', severity: 'critical', message: 'Disk usage at 89% on storage-node-03', service: 'Storage Service', timestamp: '2024-11-01T11:45:00Z', resolved: false },
  { id: 'alert-003', severity: 'warning', message: 'Database cluster response time elevated', service: 'Database Cluster', timestamp: '2024-11-01T11:30:00Z', resolved: false },
  { id: 'alert-004', severity: 'warning', message: 'CPU usage above 70% on api-server-02', service: 'API Gateway', timestamp: '2024-11-01T11:00:00Z', resolved: false },
  { id: 'alert-005', severity: 'info', message: 'Auto-scaling triggered for web tier', service: 'API Gateway', timestamp: '2024-11-01T10:30:00Z', resolved: true },
  { id: 'alert-006', severity: 'warning', message: 'SSL certificate expiring in 7 days', service: 'CDN', timestamp: '2024-11-01T09:00:00Z', resolved: false },
  { id: 'alert-007', severity: 'info', message: 'Scheduled maintenance window starting', service: 'Database Cluster', timestamp: '2024-11-01T08:00:00Z', resolved: true },
  { id: 'alert-008', severity: 'critical', message: 'Connection pool exhausted', service: 'Database Cluster', timestamp: '2024-10-31T22:00:00Z', resolved: true },
];

// ============================================================
// Resources Page Data (25 demo cloud resources)
// ============================================================

export const cloudResources: CloudResource[] = [
  { id: 'res-001', name: 'prod-api-01', type: 'compute', provider: 'aws', status: 'running', region: 'us-east-1', cost: 245.50, tags: ['production', 'api'], createdAt: '2024-01-10T08:00:00Z', metrics: { cpu: 73, memory: 68, storage: 45 } },
  { id: 'res-002', name: 'prod-api-02', type: 'compute', provider: 'aws', status: 'running', region: 'us-east-1', cost: 245.50, tags: ['production', 'api'], createdAt: '2024-01-10T08:00:00Z', metrics: { cpu: 45, memory: 52, storage: 44 } },
  { id: 'res-003', name: 'staging-web-01', type: 'compute', provider: 'aws', status: 'running', region: 'us-west-2', cost: 120.00, tags: ['staging', 'web'], createdAt: '2024-02-15T10:00:00Z', metrics: { cpu: 32, memory: 41, storage: 30 } },
  { id: 'res-004', name: 'db-primary', type: 'database', provider: 'aws', status: 'running', region: 'us-east-1', cost: 890.00, tags: ['production', 'database', 'critical'], createdAt: '2024-01-05T06:00:00Z', metrics: { cpu: 55, memory: 78, storage: 72 } },
  { id: 'res-005', name: 'db-replica-01', type: 'database', provider: 'aws', status: 'running', region: 'us-west-2', cost: 450.00, tags: ['production', 'database'], createdAt: '2024-01-05T06:30:00Z', metrics: { cpu: 28, memory: 65, storage: 71 } },
  { id: 'res-006', name: 'storage-main', type: 'storage', provider: 'aws', status: 'running', region: 'us-east-1', cost: 320.75, tags: ['production', 'storage'], createdAt: '2024-01-02T12:00:00Z', metrics: { cpu: 5, memory: 12, storage: 89 } },
  { id: 'res-007', name: 'storage-backup', type: 'storage', provider: 'gcp', status: 'running', region: 'us-central1', cost: 180.25, tags: ['backup', 'storage'], createdAt: '2024-03-01T09:00:00Z', metrics: { cpu: 3, memory: 8, storage: 67 } },
  { id: 'res-008', name: 'cdn-edge-us', type: 'network', provider: 'aws', status: 'running', region: 'us-east-1', cost: 560.00, tags: ['production', 'cdn'], createdAt: '2024-01-20T14:00:00Z', metrics: { cpu: 15, memory: 22, storage: 10 } },
  { id: 'res-009', name: 'cdn-edge-eu', type: 'network', provider: 'aws', status: 'running', region: 'eu-west-1', cost: 480.00, tags: ['production', 'cdn'], createdAt: '2024-01-20T14:30:00Z', metrics: { cpu: 18, memory: 25, storage: 12 } },
  { id: 'res-010', name: 'vpc-main', type: 'network', provider: 'aws', status: 'running', region: 'us-east-1', cost: 95.00, tags: ['production', 'network'], createdAt: '2024-01-01T00:00:00Z', metrics: { cpu: 0, memory: 0, storage: 0 } },
  { id: 'res-011', name: 'lambda-processor', type: 'serverless', provider: 'aws', status: 'running', region: 'us-east-1', cost: 45.30, tags: ['production', 'processing'], createdAt: '2024-04-10T11:00:00Z', metrics: { cpu: 25, memory: 35, storage: 5 } },
  { id: 'res-012', name: 'lambda-notifications', type: 'serverless', provider: 'aws', status: 'running', region: 'us-east-1', cost: 22.10, tags: ['production', 'notifications'], createdAt: '2024-05-15T08:00:00Z', metrics: { cpu: 10, memory: 18, storage: 2 } },
  { id: 'res-013', name: 'azure-vm-prod', type: 'compute', provider: 'azure', status: 'running', region: 'eastus', cost: 310.00, tags: ['production', 'compute'], createdAt: '2024-02-20T10:00:00Z', metrics: { cpu: 62, memory: 55, storage: 40 } },
  { id: 'res-014', name: 'azure-sql-db', type: 'database', provider: 'azure', status: 'running', region: 'eastus', cost: 650.00, tags: ['production', 'database'], createdAt: '2024-02-20T10:30:00Z', metrics: { cpu: 40, memory: 72, storage: 58 } },
  { id: 'res-015', name: 'azure-blob-store', type: 'storage', provider: 'azure', status: 'running', region: 'westeurope', cost: 210.50, tags: ['production', 'storage'], createdAt: '2024-03-05T09:00:00Z', metrics: { cpu: 2, memory: 5, storage: 78 } },
  { id: 'res-016', name: 'gcp-compute-01', type: 'compute', provider: 'gcp', status: 'running', region: 'us-central1', cost: 280.00, tags: ['production', 'ml'], createdAt: '2024-04-01T08:00:00Z', metrics: { cpu: 88, memory: 82, storage: 35 } },
  { id: 'res-017', name: 'gcp-bigquery', type: 'database', provider: 'gcp', status: 'running', region: 'us-central1', cost: 520.00, tags: ['analytics', 'database'], createdAt: '2024-04-01T08:30:00Z', metrics: { cpu: 30, memory: 45, storage: 62 } },
  { id: 'res-018', name: 'gcp-functions', type: 'serverless', provider: 'gcp', status: 'running', region: 'us-central1', cost: 35.80, tags: ['production', 'serverless'], createdAt: '2024-05-20T12:00:00Z', metrics: { cpu: 15, memory: 20, storage: 3 } },
  { id: 'res-019', name: 'dev-server-01', type: 'compute', provider: 'aws', status: 'stopped', region: 'us-west-2', cost: 0.00, tags: ['development'], createdAt: '2024-06-01T10:00:00Z', metrics: { cpu: 0, memory: 0, storage: 25 } },
  { id: 'res-020', name: 'test-db', type: 'database', provider: 'aws', status: 'stopped', region: 'us-west-2', cost: 0.00, tags: ['testing', 'database'], createdAt: '2024-06-15T14:00:00Z', metrics: { cpu: 0, memory: 0, storage: 45 } },
  { id: 'res-021', name: 'monitoring-node', type: 'compute', provider: 'aws', status: 'running', region: 'us-east-1', cost: 165.00, tags: ['production', 'monitoring'], createdAt: '2024-01-15T09:00:00Z', metrics: { cpu: 42, memory: 58, storage: 30 } },
  { id: 'res-022', name: 'load-balancer-main', type: 'network', provider: 'aws', status: 'running', region: 'us-east-1', cost: 75.00, tags: ['production', 'network'], createdAt: '2024-01-08T07:00:00Z', metrics: { cpu: 8, memory: 12, storage: 5 } },
  { id: 'res-023', name: 'cache-cluster', type: 'database', provider: 'aws', status: 'running', region: 'us-east-1', cost: 380.00, tags: ['production', 'cache', 'critical'], createdAt: '2024-01-12T11:00:00Z', metrics: { cpu: 35, memory: 85, storage: 20 } },
  { id: 'res-024', name: 'batch-processor', type: 'compute', provider: 'aws', status: 'error', region: 'us-east-1', cost: 95.00, tags: ['production', 'batch'], createdAt: '2024-07-01T06:00:00Z', metrics: { cpu: 0, memory: 0, storage: 15 } },
  { id: 'res-025', name: 'new-service-deploy', type: 'compute', provider: 'gcp', status: 'provisioning', region: 'asia-east1', cost: 0.00, tags: ['staging', 'new'], createdAt: '2024-11-01T10:00:00Z', metrics: { cpu: 0, memory: 0, storage: 0 } },
];

// ============================================================
// Analytics Page Data
// ============================================================

export const analyticsKPICards: KPICard[] = [
  {
    id: 'kpi-001',
    title: 'Avg Response Time',
    value: 142,
    unit: 'ms',
    sparklineData: [180, 165, 155, 148, 160, 145, 142],
    trend: { value: 8.2, direction: 'down' },
  },
  {
    id: 'kpi-002',
    title: 'Request Volume',
    value: 2.4,
    unit: 'M/day',
    sparklineData: [1.8, 1.9, 2.0, 2.1, 2.2, 2.3, 2.4],
    trend: { value: 12.5, direction: 'up' },
  },
  {
    id: 'kpi-003',
    title: 'Error Rate',
    value: 0.12,
    unit: '%',
    sparklineData: [0.25, 0.20, 0.18, 0.15, 0.14, 0.13, 0.12],
    trend: { value: 15.0, direction: 'down' },
  },
  {
    id: 'kpi-004',
    title: 'Monthly Cost',
    value: 14250,
    unit: '$',
    sparklineData: [15200, 14800, 14600, 14500, 14400, 14300, 14250],
    trend: { value: 6.3, direction: 'down' },
  },
];

export const analyticsHeatmapData: HeatmapCell[] = (() => {
  const rand = seededRandom(55);
  const cells: HeatmapCell[] = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      // Higher activity during business hours (9-17) on weekdays (0-4)
      let baseValue = rand() * 30;
      if (day < 5 && hour >= 9 && hour <= 17) {
        baseValue += 50 + rand() * 20;
      } else if (day < 5 && (hour >= 7 && hour <= 9 || hour >= 17 && hour <= 20)) {
        baseValue += 25 + rand() * 15;
      }
      cells.push({
        day,
        hour,
        value: Math.round(baseValue),
      });
    }
  }
  return cells;
})();

export const analyticsComparisonData: ComparisonData = {
  current: [
    { name: 'Mon', requests: 340000, errors: 420, latency: 135 },
    { name: 'Tue', requests: 380000, errors: 380, latency: 128 },
    { name: 'Wed', requests: 420000, errors: 510, latency: 142 },
    { name: 'Thu', requests: 395000, errors: 445, latency: 138 },
    { name: 'Fri', requests: 360000, errors: 390, latency: 131 },
    { name: 'Sat', requests: 180000, errors: 210, latency: 118 },
    { name: 'Sun', requests: 150000, errors: 185, latency: 115 },
  ],
  previous: [
    { name: 'Mon', requests: 310000, errors: 520, latency: 155 },
    { name: 'Tue', requests: 345000, errors: 480, latency: 148 },
    { name: 'Wed', requests: 380000, errors: 610, latency: 162 },
    { name: 'Thu', requests: 365000, errors: 545, latency: 158 },
    { name: 'Fri', requests: 330000, errors: 490, latency: 151 },
    { name: 'Sat', requests: 160000, errors: 280, latency: 132 },
    { name: 'Sun', requests: 135000, errors: 225, latency: 125 },
  ],
  changePercent: 12.5,
};
