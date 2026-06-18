// ============================================================
// Cloud Guardian - Core Type Definitions
// ============================================================

// --- User & Auth Models ---

export interface UserSettings {
  notifications: boolean;
  darkMode: boolean;
  twoFactorAuth: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'viewer' | 'editor';
  createdAt: string;
  lastLogin: string;
  settings: UserSettings;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

export interface AuthCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignUpData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

// --- Dashboard Models ---

export interface DashboardStats {
  totalResources: number;
  activeAlerts: number;
  uptimePercentage: number;
  costSavings: number;
}

export interface ResourceUsagePoint {
  timestamp: string;
  cpu: number;
  memory: number;
  network: number;
  disk: number;
}

export interface ServiceCost {
  service: string;
  cost: number;
  trend: number;
}

export interface ResourceDistribution {
  category: string;
  count: number;
  color: string;
}

export interface ActivityItem {
  id: string;
  type: 'alert' | 'deploy' | 'scale' | 'config';
  message: string;
  timestamp: string;
  severity?: 'info' | 'warning' | 'critical';
}

// --- Monitoring Models ---

export interface MetricGauge {
  id: string;
  label: string;
  value: number;
  maxValue: number;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
}

export interface ServiceHealth {
  id: string;
  name: string;
  status: 'operational' | 'degraded' | 'outage';
  uptime: number;
  lastIncident?: string;
  responseTime: number;
}

export interface AlertEvent {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  service: string;
  timestamp: string;
  resolved: boolean;
}

// --- Resource Models ---

export interface CloudResource {
  id: string;
  name: string;
  type: 'compute' | 'storage' | 'network' | 'database' | 'serverless';
  provider: 'aws' | 'azure' | 'gcp';
  status: 'running' | 'stopped' | 'error' | 'provisioning';
  region: string;
  cost: number;
  tags: string[];
  createdAt: string;
  metrics: {
    cpu: number;
    memory: number;
    storage: number;
  };
}

export interface ResourceFilter {
  type?: CloudResource['type'];
  provider?: CloudResource['provider'];
  status?: CloudResource['status'];
  search?: string;
  tags?: string[];
}

// --- Analytics Models ---

export interface AnalyticsDateRange {
  start: string;
  end: string;
  preset?: '7d' | '30d' | '90d' | 'custom';
}

export interface ComparisonData {
  current: DataPoint[];
  previous: DataPoint[];
  changePercent: number;
}

export interface HeatmapCell {
  day: number;
  hour: number;
  value: number;
}

export interface KPICard {
  id: string;
  title: string;
  value: number;
  unit: string;
  sparklineData: number[];
  trend: { value: number; direction: 'up' | 'down' };
}

// --- Chart Models ---

export interface DataPoint {
  name: string;
  [key: string]: number | string;
}

// --- Theme Configuration ---

export interface ThemeColors {
  background: {
    primary: string;
    secondary: string;
    card: string;
  };
  accent: {
    blue: string;
    purple: string;
    cyan: string;
    green: string;
    red: string;
    amber: string;
  };
  text: {
    primary: string;
    secondary: string;
    muted: string;
  };
  border: {
    default: string;
    glow: string;
  };
  glow: {
    blue: string;
    purple: string;
    cyan: string;
    green: string;
    red: string;
  };
}

export interface ThemeConfig {
  colors: ThemeColors;
  gradients: {
    background: string;
    card: string;
    border: string;
  };
  blur: {
    card: string;
    modal: string;
  };
  shadows: {
    glow: (color: string) => string;
    card: string;
  };
}

// --- Animation Variants ---

export type AnimationVariant = 'fade' | 'slideUp' | 'slideLeft' | 'scale';

export interface PageTransitionConfig {
  initial: Record<string, number>;
  animate: Record<string, number>;
  exit: Record<string, number>;
  transition: {
    duration: number;
    ease: string | number[];
  };
}

export interface AnimationVariants {
  fade: PageTransitionConfig;
  slideUp: PageTransitionConfig;
  slideLeft: PageTransitionConfig;
  scale: PageTransitionConfig;
}

// --- Component Props (shared types) ---

export type GlowColor = 'blue' | 'purple' | 'cyan' | 'green' | 'red';

export type BadgeSeverity = 'info' | 'warning' | 'critical';

export type ViewMode = 'grid' | 'table';
