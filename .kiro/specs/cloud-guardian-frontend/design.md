# Design Document: Cloud Guardian Frontend

## Overview

Cloud Guardian is a modern cloud monitoring and management platform frontend built with React 18+ and TypeScript. The application provides a futuristic, premium, and visually alive experience through extensive use of animations (Framer Motion), glassmorphism effects, particle backgrounds, and electric/neon design accents. The platform enables users to monitor cloud resources, track costs, visualize analytics, and manage their infrastructure through an intuitive dark-mode interface.

The frontend is entirely client-side with local state authentication (no real backend), using demo/dummy data for all charts and statistics. Every interaction is designed to feel responsive and dynamic — no page should feel static. The design language centers on a dark gradient background with electric blue, purple, and cyan accents creating a futuristic atmosphere.

The architecture follows a component-driven approach with shared UI primitives, layout components, chart wrappers, and visual effect components. State management uses React Context for authentication and theming, with custom hooks encapsulating reusable animation and data logic.

## Architecture

```mermaid
graph TD
    subgraph App["Cloud Guardian App"]
        Router["React Router"]
        AuthCtx["AuthContext"]
        ThemeCtx["ThemeContext"]
    end

    subgraph Pages["Pages Layer"]
        Landing["Landing Page"]
        Auth["Auth Pages (SignIn/SignUp)"]
        Dashboard["Dashboard"]
        Monitoring["Monitoring"]
        Resources["Resources"]
        Analytics["Analytics"]
        Profile["Profile"]
    end

    subgraph Layout["Layout Components"]
        Sidebar["Collapsible Sidebar"]
        Navbar["Top Navbar"]
        PageWrapper["PageWrapper (AnimatePresence)"]
    end

    subgraph UI["UI Components"]
        Button["Button"]
        Card["GlowCard"]
        Input["Input (Floating Label)"]
        Modal["Modal"]
        Badge["Badge"]
        Toggle["Toggle"]
    end

    subgraph Charts["Chart Components"]
        LineChart["LineChart"]
        BarChart["BarChart"]
        DonutChart["DonutChart"]
        Gauge["Gauge"]
    end

    subgraph Effects["Effect Components"]
        Particles["ParticleBackground"]
        GlowCard["GlowCard"]
        Lightning["LightningBolt"]
    end

    subgraph Hooks["Custom Hooks"]
        useCountUp["useCountUp"]
        useScrollReveal["useScrollReveal"]
        useAuth["useAuth"]
    end

    Router --> Pages
    Pages --> Layout
    Pages --> UI
    Pages --> Charts
    Pages --> Effects
    Pages --> Hooks
    AuthCtx --> Pages
    ThemeCtx --> Pages
```

## Sequence Diagrams

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant LP as Landing Page
    participant AP as Auth Page
    participant AC as AuthContext
    participant LS as LocalStorage
    participant D as Dashboard

    U->>LP: Visit Cloud Guardian
    LP->>LP: Play entrance animation + particles
    U->>LP: Click "Sign In"
    LP->>AP: Navigate with page transition
    AP->>AP: Render glassmorphism card
    U->>AP: Enter credentials
    AP->>AP: Validate inputs (animated errors)
    AP->>AC: authenticate(email, password)
    AC->>LS: Store auth token + user data
    AC-->>AP: Success result
    AP->>D: Navigate to Dashboard
    D->>D: Play entrance + typing animation
```

### Dashboard Data Loading Flow

```mermaid
sequenceDiagram
    participant U as User
    participant D as Dashboard Page
    participant H as Custom Hooks
    participant DM as Demo Data Module
    participant C as Chart Components

    U->>D: Navigate to Dashboard
    D->>D: Show skeleton loading states
    D->>H: useCountUp(targetValue)
    D->>DM: fetchDemoStats()
    DM-->>D: Return demo statistics
    D->>C: Render charts with data
    C->>C: Animate chart entrance
    H-->>D: Animated count values
    D->>D: Staggered card fade-in
    D->>D: Start real-time pulse indicators
```

### Page Navigation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant PW as PageWrapper
    participant FM as Framer Motion
    participant OP as Old Page
    participant NP as New Page

    U->>PW: Trigger navigation
    PW->>FM: AnimatePresence exit
    FM->>OP: Fade out + slide up
    OP-->>FM: Exit complete
    FM->>NP: Mount new page
    FM->>NP: Fade in + slide down
    NP->>NP: Trigger scroll reveal animations
    NP->>NP: Initialize particle effects
```

## Components and Interfaces

### Component: PageWrapper

**Purpose**: Wraps all pages with consistent enter/exit animations using Framer Motion's AnimatePresence.

```typescript
interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  animationVariant?: 'fade' | 'slideUp' | 'slideLeft' | 'scale';
}
```

**Responsibilities**:
- Apply consistent page transition animations
- Handle AnimatePresence exit animations
- Provide layout stability during transitions
- Support configurable animation variants

### Component: Sidebar

**Purpose**: Collapsible navigation sidebar with glowing active state indicators.

```typescript
interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  path: string;
  badge?: number;
}
```

**Responsibilities**:
- Render navigation items with icons
- Show glowing active state for current route
- Collapse to icon-only mode on toggle
- Collapse to hamburger menu on mobile
- Animate expand/collapse transitions

### Component: GlowCard

**Purpose**: Reusable card component with glowing border effects and hover animations.

```typescript
interface GlowCardProps {
  children: React.ReactNode;
  glowColor?: 'blue' | 'purple' | 'cyan' | 'green' | 'red';
  hoverScale?: number;
  className?: string;
  onClick?: () => void;
  tilt?: boolean;
}
```

**Responsibilities**:
- Render glassmorphism card with backdrop blur
- Apply gradient border glow effect
- Handle hover scale (1.02-1.05) animation
- Support optional 3D tilt effect on hover
- Configurable glow accent color

### Component: StatsCard

**Purpose**: Dashboard statistics card with count-up animation and status indicators.

```typescript
interface StatsCardProps {
  title: string;
  value: number;
  suffix?: string;
  prefix?: string;
  icon: LucideIcon;
  trend?: { value: number; direction: 'up' | 'down' };
  glowColor: 'blue' | 'purple' | 'cyan' | 'green';
}
```

**Responsibilities**:
- Display statistic with count-up animation on mount
- Show trend indicator (up/down with percentage)
- Render icon with matching glow color
- Apply staggered entrance animation
- Pulse effect for real-time indicators

### Component: Input (Floating Label)

**Purpose**: Form input with floating label animation, validation states, and visual feedback.

```typescript
interface InputProps {
  label: string;
  type: 'text' | 'email' | 'password' | 'number';
  value: string;
  onChange: (value: string) => void;
  error?: string;
  showPasswordToggle?: boolean;
  required?: boolean;
  disabled?: boolean;
}
```

**Responsibilities**:
- Render input with floating label that animates on focus/filled
- Show/hide password toggle for password fields
- Display error state with red glow + shake animation
- Display success state with green glow
- Support disabled state with reduced opacity

### Component: ParticleBackground

**Purpose**: Animated particle/lightning background effect using tsParticles.

```typescript
interface ParticleBackgroundProps {
  variant: 'lightning' | 'stars' | 'network' | 'snow';
  density?: 'low' | 'medium' | 'high';
  color?: string;
  interactive?: boolean;
}
```

**Responsibilities**:
- Render canvas-based particle animation
- Support multiple particle effect variants
- React to mouse movement when interactive
- Maintain performance (throttle on low-end devices)
- Clean up on unmount

### Component: Gauge

**Purpose**: Circular progress gauge with glow effect for monitoring metrics.

```typescript
interface GaugeProps {
  value: number;
  maxValue: number;
  label: string;
  unit: string;
  size?: 'sm' | 'md' | 'lg';
  thresholds?: {
    warning: number;
    critical: number;
  };
  animated?: boolean;
}
```

**Responsibilities**:
- Render circular SVG progress indicator
- Animate fill on mount and value changes
- Apply glow effect matching threshold color (green/yellow/red)
- Display value with unit in center
- Support configurable warning/critical thresholds

### Component: Charts (LineChart, BarChart, DonutChart)

**Purpose**: Themed chart wrappers around Recharts with consistent styling and animations.

```typescript
interface ChartBaseProps {
  data: DataPoint[];
  width?: number | string;
  height?: number;
  animated?: boolean;
  className?: string;
}

interface LineChartProps extends ChartBaseProps {
  lines: Array<{ dataKey: string; color: string; label: string }>;
  showGrid?: boolean;
  showTooltip?: boolean;
}

interface BarChartProps extends ChartBaseProps {
  bars: Array<{ dataKey: string; color: string; label: string }>;
  stacked?: boolean;
}

interface DonutChartProps extends ChartBaseProps {
  innerRadius?: number;
  outerRadius?: number;
  showLabels?: boolean;
}

interface DataPoint {
  name: string;
  [key: string]: number | string;
}
```

**Responsibilities**:
- Apply Cloud Guardian dark theme to Recharts
- Animate chart entrance with Framer Motion
- Support responsive sizing
- Show custom tooltips with glassmorphism style
- Glow effect on data points/bars on hover

## Data Models

### User Model

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'viewer' | 'editor';
  createdAt: string;
  lastLogin: string;
  settings: UserSettings;
}

interface UserSettings {
  notifications: boolean;
  darkMode: boolean;
  twoFactorAuth: boolean;
}
```

**Validation Rules**:
- Email must match standard email regex pattern
- Name must be 2-50 characters, alphanumeric + spaces
- Password must be 8+ characters with uppercase, lowercase, number
- Role must be one of the defined enum values

### Auth State Model

```typescript
interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

interface AuthCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

interface SignUpData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}
```

**Validation Rules**:
- confirmPassword must match password exactly
- Email must not already exist in demo user store
- Token is a generated UUID string stored in localStorage

### Dashboard Data Models

```typescript
interface DashboardStats {
  totalResources: number;
  activeAlerts: number;
  uptimePercentage: number;
  costSavings: number;
}

interface ResourceUsagePoint {
  timestamp: string;
  cpu: number;
  memory: number;
  network: number;
  disk: number;
}

interface ServiceCost {
  service: string;
  cost: number;
  trend: number;
}

interface ResourceDistribution {
  category: string;
  count: number;
  color: string;
}

interface ActivityItem {
  id: string;
  type: 'alert' | 'deploy' | 'scale' | 'config';
  message: string;
  timestamp: string;
  severity?: 'info' | 'warning' | 'critical';
}
```

### Monitoring Models

```typescript
interface MetricGauge {
  id: string;
  label: string;
  value: number;
  maxValue: number;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
}

interface ServiceHealth {
  id: string;
  name: string;
  status: 'operational' | 'degraded' | 'outage';
  uptime: number;
  lastIncident?: string;
  responseTime: number;
}

interface AlertEvent {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  service: string;
  timestamp: string;
  resolved: boolean;
}
```

### Resource Models

```typescript
interface CloudResource {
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

interface ResourceFilter {
  type?: CloudResource['type'];
  provider?: CloudResource['provider'];
  status?: CloudResource['status'];
  search?: string;
  tags?: string[];
}
```

### Analytics Models

```typescript
interface AnalyticsDateRange {
  start: string;
  end: string;
  preset?: '7d' | '30d' | '90d' | 'custom';
}

interface ComparisonData {
  current: DataPoint[];
  previous: DataPoint[];
  changePercent: number;
}

interface HeatmapCell {
  day: number;
  hour: number;
  value: number;
}

interface KPICard {
  id: string;
  title: string;
  value: number;
  unit: string;
  sparklineData: number[];
  trend: { value: number; direction: 'up' | 'down' };
}
```

## Algorithmic Pseudocode

### Main Authentication Algorithm

```typescript
// Authentication flow using local state (demo mode)
function authenticate(credentials: AuthCredentials): AuthResult {
  // Preconditions:
  // - credentials.email is non-empty and valid email format
  // - credentials.password is non-empty
  
  const user = DEMO_USERS.find(u => u.email === credentials.email);
  
  if (!user) {
    return { success: false, error: 'User not found' };
  }
  
  if (user.passwordHash !== hashPassword(credentials.password)) {
    return { success: false, error: 'Invalid password' };
  }
  
  const token = generateUUID();
  
  if (credentials.rememberMe) {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
  } else {
    sessionStorage.setItem('auth_token', token);
    sessionStorage.setItem('auth_user', JSON.stringify(user));
  }
  
  return { success: true, user, token };
  
  // Postconditions:
  // - If success: token is stored in storage, user object is returned
  // - If failure: error message describes the reason
  // - No network calls are made (local demo auth)
}
```

### Form Validation Algorithm

```typescript
// Input validation with animated error feedback
function validateForm(formData: SignUpData): ValidationResult {
  // Preconditions:
  // - formData object contains all required fields
  // - Fields may be empty strings but not undefined

  const errors: Record<string, string> = {};

  // Name validation
  if (!formData.name || formData.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (formData.name.length > 50) {
    errors.name = 'Name must be under 50 characters';
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formData.email || !emailRegex.test(formData.email)) {
    errors.email = 'Please enter a valid email address';
  }

  // Password validation
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  if (!formData.password || !passwordRegex.test(formData.password)) {
    errors.password = 'Password must be 8+ chars with uppercase, lowercase, and number';
  }

  // Confirm password validation
  if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };

  // Postconditions:
  // - isValid is true if and only if errors object is empty
  // - Each error key corresponds to the field name
  // - Error messages are user-friendly strings
  // - No side effects on input formData
}
```

### Count-Up Animation Algorithm

```typescript
// Hook: Animates a number from 0 to target with easing
function useCountUp(target: number, duration: number = 2000): number {
  // Preconditions:
  // - target is a finite positive number
  // - duration is positive milliseconds

  const [current, setCurrent] = useState(0);
  const startTime = useRef<number | null>(null);
  const animationFrame = useRef<number>();

  useEffect(() => {
    const easeOutQuart = (t: number): number => 1 - Math.pow(1 - t, 4);

    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const elapsed = timestamp - startTime.current;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuart(progress);

      setCurrent(Math.floor(easedProgress * target));

      if (progress < 1) {
        animationFrame.current = requestAnimationFrame(animate);
      }
    };

    animationFrame.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [target, duration]);

  return current;

  // Postconditions:
  // - Returns animated value between 0 and target
  // - Animation completes within specified duration
  // - Uses easeOutQuart easing for natural feel
  // - Cleans up animation frame on unmount

  // Loop Invariant:
  // - 0 <= current <= target at all times
  // - progress monotonically increases from 0 to 1
}
```

### Scroll Reveal Animation Algorithm

```typescript
// Hook: Triggers animations when elements enter viewport
function useScrollReveal(options?: ScrollRevealOptions): {
  ref: RefObject<HTMLElement>;
  isVisible: boolean;
} {
  // Preconditions:
  // - IntersectionObserver API is available in browser
  // - options.threshold is between 0 and 1

  const ref = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Once revealed, stop observing (one-time animation)
          if (ref.current) observer.unobserve(ref.current);
        }
      },
      {
        threshold: options?.threshold ?? 0.1,
        rootMargin: options?.rootMargin ?? '0px 0px -50px 0px',
      }
    );

    if (ref.current) observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };

  // Postconditions:
  // - isVisible transitions from false to true exactly once
  // - Transition occurs when element crosses threshold into viewport
  // - Observer is cleaned up on unmount
  // - No memory leaks from unobserved elements
}
```

### Resource Filtering Algorithm

```typescript
// Filters and searches cloud resources with animated results
function filterResources(
  resources: CloudResource[],
  filter: ResourceFilter
): CloudResource[] {
  // Preconditions:
  // - resources is a valid array (may be empty)
  // - filter fields are optional, undefined means "no filter"

  let result = [...resources];

  // Apply type filter
  if (filter.type) {
    result = result.filter(r => r.type === filter.type);
  }

  // Apply provider filter
  if (filter.provider) {
    result = result.filter(r => r.provider === filter.provider);
  }

  // Apply status filter
  if (filter.status) {
    result = result.filter(r => r.status === filter.status);
  }

  // Apply tag filter (resource must have ALL specified tags)
  if (filter.tags && filter.tags.length > 0) {
    result = result.filter(r =>
      filter.tags!.every(tag => r.tags.includes(tag))
    );
  }

  // Apply search (fuzzy match on name, type, region)
  if (filter.search && filter.search.trim()) {
    const query = filter.search.toLowerCase().trim();
    result = result.filter(r =>
      r.name.toLowerCase().includes(query) ||
      r.type.toLowerCase().includes(query) ||
      r.region.toLowerCase().includes(query)
    );
  }

  return result;

  // Postconditions:
  // - Result is a subset of input resources
  // - All items in result satisfy every non-undefined filter criterion
  // - Original resources array is not mutated
  // - Result maintains original relative ordering (stable filter)

  // Loop Invariant:
  // - After each filter step, result contains only items
  //   satisfying all previously applied filters
}
```

## Key Functions with Formal Specifications

### Function: initializeTheme()

```typescript
function initializeTheme(): ThemeConfig
```

**Preconditions:**
- DOM is available (client-side rendering)
- CSS custom properties are supported by browser

**Postconditions:**
- Returns complete ThemeConfig with all color values
- CSS variables are set on document root
- Dark mode is active by default
- All gradient, glow, and accent colors are accessible via config

**Loop Invariants:** N/A

### Function: animatePageTransition()

```typescript
function animatePageTransition(
  direction: 'enter' | 'exit',
  variant: AnimationVariant
): MotionProps
```

**Preconditions:**
- Framer Motion is loaded and AnimatePresence wraps router
- variant is one of: 'fade', 'slideUp', 'slideLeft', 'scale'

**Postconditions:**
- Returns valid Framer Motion props (initial, animate, exit)
- Enter animations start from invisible/offset state to visible
- Exit animations end at invisible/offset state
- Duration is between 200ms and 500ms
- Easing uses smooth curves (no linear motion)

**Loop Invariants:** N/A

### Function: generateDemoData()

```typescript
function generateDemoData(
  type: 'timeseries' | 'distribution' | 'costs' | 'activity',
  count: number
): DataPoint[]
```

**Preconditions:**
- count is a positive integer <= 1000
- type is a valid data generation category

**Postconditions:**
- Returns exactly `count` data points
- All numeric values are within realistic ranges for cloud metrics
- Timeseries data is chronologically ordered
- Distribution data sums are consistent (percentages sum to ~100)
- Activity data timestamps are in descending order (most recent first)

**Loop Invariants:**
- Generated values stay within defined min/max bounds per metric type
- Timestamps maintain monotonic ordering per requirements

### Function: calculateHealthStatus()

```typescript
function calculateHealthStatus(metrics: MetricGauge[]): OverallHealth
```

**Preconditions:**
- metrics is non-empty array
- Each metric has value between 0 and maxValue

**Postconditions:**
- Returns 'healthy' if all metrics below warning threshold
- Returns 'warning' if any metric between warning and critical threshold
- Returns 'critical' if any metric above critical threshold
- Status reflects the WORST metric (most severe wins)

**Loop Invariants:**
- currentWorstStatus only escalates (healthy → warning → critical), never de-escalates

## Example Usage

### Landing Page Setup

```typescript
// Landing.tsx - Main entry with particle background and CTA
import { motion } from 'framer-motion';
import { ParticleBackground } from '@/components/effects/ParticleBackground';
import { LightningBolt } from '@/components/effects/LightningBolt';
import { Button } from '@/components/ui/Button';

export function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#0a0a1a] to-[#1a1a2e]">
      <ParticleBackground variant="lightning" interactive density="medium" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center justify-center min-h-screen"
      >
        <LightningBolt className="w-24 h-24 text-[#00d4ff] animate-pulse" />
        <h1 className="text-6xl font-bold text-white mt-6 neon-glow">
          Cloud Guardian
        </h1>
        <p className="text-gray-400 text-xl mt-4">
          Protect. Monitor. Optimize your Cloud.
        </p>
        
        <div className="flex gap-4 mt-10">
          <Button variant="primary" glow>Sign In</Button>
          <Button variant="outline" glow>Sign Up</Button>
        </div>
      </motion.div>
    </div>
  );
}
```

### Dashboard Stats Cards with Count-Up

```typescript
// Dashboard.tsx - Stats cards with animations
import { useCountUp } from '@/hooks/useCountUp';
import { StatsCard } from '@/components/ui/StatsCard';
import { Shield, AlertTriangle, TrendingUp, DollarSign } from 'lucide-react';

const stats = [
  { title: 'Total Resources', value: 1247, icon: Shield, color: 'blue' },
  { title: 'Active Alerts', value: 23, icon: AlertTriangle, color: 'purple' },
  { title: 'Uptime %', value: 99.7, icon: TrendingUp, color: 'cyan', suffix: '%' },
  { title: 'Cost Savings', value: 12400, icon: DollarSign, color: 'green', prefix: '$' },
];

export function DashboardStats() {
  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {stats.map((stat, i) => (
        <motion.div key={stat.title} variants={staggerItem}>
          <StatsCard {...stat} glowColor={stat.color} />
        </motion.div>
      ))}
    </motion.div>
  );
}
```

### Auth Form with Glassmorphism

```typescript
// SignIn.tsx - Glassmorphism auth card with validation
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';

export function SignIn() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { login, error: authError } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      // Trigger shake animation on error fields
      return;
    }
    await login(formData);
  };

  return (
    <motion.div
      className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8 shadow-2xl"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(v) => setFormData(prev => ({ ...prev, email: v }))}
          error={errors.email}
        />
        <Input
          label="Password"
          type="password"
          value={formData.password}
          onChange={(v) => setFormData(prev => ({ ...prev, password: v }))}
          error={errors.password}
          showPasswordToggle
        />
        <Button type="submit" variant="primary" glow fullWidth>
          Sign In
        </Button>
      </form>

      <AnimatePresence>
        {authError && (
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            className="absolute top-4 right-4 bg-red-500/20 border border-red-500/50 rounded-lg p-3"
          >
            {authError}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
```

### Monitoring Gauge Component

```typescript
// Gauge usage in Monitoring page
import { Gauge } from '@/components/charts/Gauge';

const metrics: MetricGauge[] = [
  { id: 'cpu', label: 'CPU Usage', value: 73, maxValue: 100, unit: '%', status: 'warning' },
  { id: 'memory', label: 'Memory', value: 8.2, maxValue: 16, unit: 'GB', status: 'healthy' },
  { id: 'network', label: 'Network I/O', value: 450, maxValue: 1000, unit: 'Mbps', status: 'healthy' },
  { id: 'disk', label: 'Disk Usage', value: 89, maxValue: 100, unit: '%', status: 'critical' },
];

export function MonitoringGauges() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric) => (
        <Gauge
          key={metric.id}
          value={metric.value}
          maxValue={metric.maxValue}
          label={metric.label}
          unit={metric.unit}
          thresholds={{ warning: 70, critical: 85 }}
          animated
        />
      ))}
    </div>
  );
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Auth State Integrity

*For any* auth state where isAuthenticated is true, the user object SHALL be non-null and the token SHALL be non-null. Conversely, when isAuthenticated is false, user and token SHALL both be null.

**Validates: Requirements 1.4, 1.6**

### Property 2: Auth Credential Rejection

*For any* email not present in the demo user store, authentication SHALL return a "User not found" error. *For any* valid email paired with a password that does not match the stored hash, authentication SHALL return an "Invalid password" error.

**Validates: Requirements 1.2, 1.3**

### Property 3: Auth Storage Persistence

*For any* successful authentication with rememberMe true, the token SHALL be stored in localStorage. *For any* successful authentication with rememberMe false, the token SHALL be stored in sessionStorage.

**Validates: Requirement 1.1**

### Property 4: Form Validator Consistency

*For any* form input object, the Form_Validator SHALL return isValid equal to true if and only if the errors object has zero keys. There is no state where isValid is true and errors exist, or isValid is false and errors is empty.

**Validates: Requirement 2.5**

### Property 5: Name Validation Rejects Invalid Lengths

*For any* string with length less than 2 or greater than 50, the Form_Validator SHALL include a name error in the returned errors object.

**Validates: Requirement 2.1**

### Property 6: Email Validation Rejects Invalid Format

*For any* string that does not match the email pattern (non-empty local part, @, non-empty domain with dot), the Form_Validator SHALL include an email error in the returned errors object.

**Validates: Requirement 2.2**

### Property 7: Password Validation Rejects Weak Passwords

*For any* password string that lacks at least one uppercase letter, one lowercase letter, one digit, or has fewer than 8 characters, the Form_Validator SHALL include a password error in the returned errors object.

**Validates: Requirement 2.3**

### Property 8: Password Confirmation Mismatch

*For any* two distinct strings used as password and confirmPassword fields, the Form_Validator SHALL include a confirmPassword error in the returned errors object.

**Validates: Requirement 2.4**

### Property 9: Route Protection

*For any* protected route in the application, an unauthenticated user attempting to access it SHALL be redirected to the sign-in page with no protected content rendered. *For any* authenticated user, all protected routes SHALL be accessible.

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 10: Count-Up Bounds and Monotonicity

*For any* target value T and any two progress values t1 < t2 in [0, 1], the computed count-up value at t1 SHALL be less than or equal to the value at t2 (monotonically non-decreasing), and all values SHALL be in the range [0, T] inclusive.

**Validates: Requirements 5.2, 5.3**

### Property 11: Count-Up Completion

*For any* positive target number T, when the animation progress reaches 1.0, the Count_Up_Hook SHALL return the exact target value (floored to integer).

**Validates: Requirements 5.1, 5.4**

### Property 12: Page Transition Variant Validity

*For any* valid animation variant (fade, slideUp, slideLeft, scale), the Page_Transition_System SHALL return valid motion props containing initial, animate, and exit states with a duration between 200ms and 500ms.

**Validates: Requirements 4.3, 4.4**

### Property 13: Scroll Reveal One-Time Transition

*For any* element using the Scroll_Reveal_Hook, the isVisible state SHALL transition from false to true exactly once and never revert to false, regardless of subsequent intersection events.

**Validates: Requirement 4.6**

### Property 14: Health Status Worst-Case Escalation

*For any* non-empty set of metrics, the Health_Calculator SHALL return the severity of the single worst metric. If any metric is at or above its critical threshold, the result SHALL be "critical". If no metric is critical but any is at or above warning, the result SHALL be "warning". Only when all metrics are below their warning thresholds SHALL the result be "healthy".

**Validates: Requirements 8.6, 8.7**

### Property 15: Gauge Threshold Color Mapping

*For any* gauge with defined warning and critical thresholds, when the value is below warning the gauge SHALL display green, when between warning (inclusive) and critical the gauge SHALL display yellow/amber, and when at or above critical the gauge SHALL display red.

**Validates: Requirements 8.2, 8.3, 8.4**

### Property 16: Resource Filter Subset Invariant

*For any* resource array and any filter combination, the result of filterResources SHALL be a subset of the original array, the original array SHALL not be mutated, and the relative ordering of items in the result SHALL match their original ordering.

**Validates: Requirements 9.6, 9.7**

### Property 17: Resource Filter Correctness

*For any* resource array and any combination of active filters (type, provider, status, tags, search), every item in the filtered result SHALL satisfy ALL active filter criteria simultaneously: matching type, matching provider, matching status, containing all specified tags, and containing the search query (case-insensitive) in name, type, or region.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.8**

### Property 18: Demo Data Count Accuracy

*For any* valid data type and any count N in [1, 1000], the Demo_Data_Generator SHALL return exactly N data points.

**Validates: Requirements 13.1, 13.5**

### Property 19: Demo Data Ordering

*For any* generated timeseries data, timestamps SHALL be in ascending chronological order. *For any* generated activity data, timestamps SHALL be in descending order (most recent first).

**Validates: Requirements 13.1, 13.3**

### Property 20: Demo Data Value Bounds

*For any* generated data point from the Demo_Data_Generator, all numeric values SHALL be within the defined minimum and maximum bounds for the corresponding metric type.

**Validates: Requirements 13.2, 13.4**

## Error Handling

### Error Scenario 1: Invalid Authentication Credentials

**Condition**: User submits sign-in form with incorrect email or password
**Response**: 
- Input fields receive red glow border
- Error toast slides in from right with message
- Form shakes briefly (200ms)
- No navigation occurs
**Recovery**: User corrects inputs and resubmits

### Error Scenario 2: Form Validation Failures

**Condition**: User submits form with empty or invalid fields
**Response**:
- Each invalid field shows red glow + error text below
- Fields with errors receive shake animation
- Submit button remains disabled until errors are corrected
- Errors clear when user modifies the field
**Recovery**: Errors clear individually as user fixes each field

### Error Scenario 3: Chart Data Loading Failure

**Condition**: Demo data generation fails or returns empty dataset
**Response**:
- Chart area shows "No data available" message with muted icon
- Surrounding cards still render with fallback values (0)
- No crash or blank screen
**Recovery**: Component retries on next render cycle or page revisit

### Error Scenario 4: Browser Compatibility (Particles/WebGL)

**Condition**: User's browser doesn't support canvas/WebGL for particle effects
**Response**:
- ParticleBackground gracefully degrades to static gradient
- No console errors thrown
- All other functionality remains intact
**Recovery**: No action needed; app works without particles

### Error Scenario 5: LocalStorage Unavailable

**Condition**: localStorage/sessionStorage is unavailable (private browsing restrictions)
**Response**:
- Auth state works in memory only (no persistence)
- User is warned that session won't persist on refresh
- All features remain functional during session
**Recovery**: User re-authenticates on page refresh

## Testing Strategy

### Unit Testing Approach

- Test all utility functions (validators, formatters, data generators)
- Test custom hooks (useCountUp, useScrollReveal, useAuth) with React Testing Library
- Test component rendering and state transitions
- Test AuthContext provider with mock storage
- Coverage goal: 80% for utilities and hooks, 70% for components

### Property-Based Testing Approach

**Property Test Library**: fast-check

Key properties to test:
- `validateForm`: For any random string inputs, validation always returns a consistent result (isValid matches empty errors object)
- `filterResources`: For any filter combination, result is always a subset of input
- `useCountUp`: For any positive target number, final value equals target after duration
- `generateDemoData`: For any count N, always returns exactly N items within valid ranges
- `calculateHealthStatus`: For any metric values, status is always one of the three valid values

### Integration Testing Approach

- Test full authentication flow (sign up → sign in → dashboard → sign out)
- Test navigation between all pages with AnimatePresence
- Test responsive layout breakpoints
- Test filter + search combination on Resources page
- Test chart rendering with various data sizes

## Performance Considerations

- **Particle Effects**: Limit particle count based on device performance; use `requestAnimationFrame` with throttling; disable on mobile if frame rate drops below 30fps
- **Chart Rendering**: Use Recharts' built-in animation with `isAnimationActive` disabled for large datasets (>1000 points); implement virtualization for activity feeds
- **Image/Avatar Loading**: Use lazy loading for profile avatars; implement skeleton states during load
- **Animation Budget**: Keep all animations under 500ms; use `will-change` CSS property sparingly; prefer `transform` and `opacity` for GPU-accelerated animations
- **Bundle Size**: Code-split pages with React.lazy; tree-shake unused Lucide icons; load tsParticles only on pages that use it
- **Re-render Prevention**: Memoize chart data computations; use React.memo for pure UI components; context splitting to prevent unnecessary re-renders

## Security Considerations

- **No Real Authentication**: This is a demo app with local state auth. In production, replace with proper OAuth/JWT flow
- **Input Sanitization**: All user inputs are validated client-side; no raw HTML rendering (XSS prevention)
- **Storage**: Tokens stored in localStorage for demo only. Production should use httpOnly cookies
- **Content Security Policy**: Avoid inline scripts; tsParticles uses canvas API (not innerHTML)
- **Dependency Audit**: Pin all dependency versions; audit for known vulnerabilities before deployment

## Dependencies

| Package | Purpose | Version |
|---------|---------|---------|
| react | UI framework | ^18.2.0 |
| react-dom | DOM rendering | ^18.2.0 |
| react-router-dom | Client-side routing | ^6.20.0 |
| framer-motion | Animations & transitions | ^10.16.0 |
| tailwindcss | Utility-first CSS | ^3.4.0 |
| @tsparticles/react | Particle background effects | ^3.0.0 |
| recharts | Chart components | ^2.10.0 |
| lucide-react | Icon library | ^0.294.0 |
| clsx | Conditional classNames | ^2.0.0 |
| tailwind-merge | Merge Tailwind classes | ^2.1.0 |

**Dev Dependencies:**
| Package | Purpose | Version |
|---------|---------|---------|
| typescript | Type safety | ^5.3.0 |
| vite | Build tool | ^5.0.0 |
| @testing-library/react | Component testing | ^14.1.0 |
| fast-check | Property-based testing | ^3.14.0 |
| vitest | Test runner | ^1.0.0 |
| @types/react | React type definitions | ^18.2.0 |
| autoprefixer | CSS vendor prefixes | ^10.4.0 |
| postcss | CSS processing | ^8.4.0 |
