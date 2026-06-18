# Implementation Plan: Cloud Guardian Frontend

## Overview

Build a modern cloud monitoring and management platform frontend using React 18+, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, tsParticles, and Lucide React. The implementation follows a component-driven architecture with shared UI primitives, layout components, effect components, chart wrappers, and custom hooks. Authentication uses local state with demo data.

## Tasks

- [x] 1. Set up project structure, dependencies, and core configuration
  - [x] 1.1 Initialize Vite React TypeScript project with all dependencies
    - Initialize project with `npm create vite@latest` using react-ts template
    - Install dependencies: react-router-dom, framer-motion, tailwindcss, @tsparticles/react, recharts, lucide-react, clsx, tailwind-merge
    - Install dev dependencies: vitest, @testing-library/react, fast-check, autoprefixer, postcss
    - Configure Tailwind with custom dark theme colors (electric blue, purple, cyan accents), gradient backgrounds
    - Configure Vite path aliases (`@/` → `src/`)
    - Set up PostCSS with autoprefixer
    - _Requirements: 16.1, 16.4_

  - [x] 1.2 Create directory structure and core type definitions
    - Create folder structure: `src/components/{ui,charts,effects,layout}`, `src/pages`, `src/hooks`, `src/context`, `src/data`, `src/utils`, `src/types`
    - Define all TypeScript interfaces from the design: User, AuthState, AuthCredentials, SignUpData, DashboardStats, CloudResource, ResourceFilter, MetricGauge, ServiceHealth, AlertEvent, AnalyticsDateRange, KPICard, HeatmapCell
    - Define theme configuration types and animation variant types
    - _Requirements: 16.4_

  - [x] 1.3 Set up React Router with route configuration and layout shell
    - Configure BrowserRouter with routes: `/` (Landing), `/signin`, `/signup`, `/dashboard`, `/monitoring`, `/resources`, `/analytics`, `/profile`
    - Create a basic App component wrapping routes with context providers
    - Create placeholder page components for all routes
    - _Requirements: 3.1, 3.2_

- [x] 2. Implement authentication system and form validation
  - [x] 2.1 Implement AuthContext provider with local storage
    - Create AuthContext with state: isAuthenticated, user, token, loading, error
    - Implement `authenticate(credentials)` function with demo user lookup and password check
    - Implement `signUp(data)` function with duplicate email check
    - Implement `signOut()` function clearing storage and state
    - Implement `rememberMe` logic (localStorage vs sessionStorage)
    - Implement session restoration on app load from stored token/user
    - Handle storage unavailability with in-memory fallback and warning
    - Create demo users data module with at least 3 test users
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9_

  - [ ]* 2.2 Write property tests for Auth State Integrity
    - **Property 1: Auth State Integrity** — For any auth state where isAuthenticated is true, user and token are non-null; when false, both are null
    - **Validates: Requirements 1.4, 1.6**

  - [ ]* 2.3 Write property tests for Auth Credential Rejection
    - **Property 2: Auth Credential Rejection** — For any email not in demo store, return "User not found"; for valid email with wrong password, return "Invalid password"
    - **Validates: Requirements 1.2, 1.3**

  - [ ]* 2.4 Write property tests for Auth Storage Persistence
    - **Property 3: Auth Storage Persistence** — rememberMe true stores in localStorage; false stores in sessionStorage
    - **Validates: Requirement 1.1**

  - [x] 2.5 Implement Form Validator utility
    - Implement `validateForm(formData: SignUpData)` function with name, email, password, and confirmPassword validation
    - Name validation: trimmed length 2-50, alphanumeric + spaces only
    - Email validation: regex pattern with non-empty local part, @, domain with dot
    - Password validation: 8+ chars, uppercase, lowercase, digit
    - Confirm password validation: must match password field
    - Return `{ isValid, errors }` where isValid is true iff errors is empty
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.8_

  - [ ]* 2.6 Write property tests for Form Validator
    - **Property 4: Form Validator Consistency** — isValid is true iff errors object has zero keys
    - **Property 5: Name Validation Rejects Invalid Lengths** — strings < 2 or > 50 chars produce name error
    - **Property 6: Email Validation Rejects Invalid Format** — strings without valid email pattern produce email error
    - **Property 7: Password Validation Rejects Weak Passwords** — passwords missing uppercase, lowercase, digit, or < 8 chars produce error
    - **Property 8: Password Confirmation Mismatch** — distinct password and confirmPassword produce error
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5**

  - [x] 2.7 Implement ProtectedRoute component
    - Create a route guard component that checks AuthContext isAuthenticated
    - Redirect unauthenticated users to `/signin`
    - Show loading indicator while auth state is being determined
    - Redirect authenticated users away from `/signin` and `/signup` to `/dashboard`
    - Handle token invalidation while on protected route
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ]* 2.8 Write property tests for Route Protection
    - **Property 9: Route Protection** — Unauthenticated users redirected from protected routes; authenticated users can access all protected routes
    - **Validates: Requirements 3.1, 3.2, 3.3**

- [x] 3. Checkpoint - Ensure auth and validation tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement UI primitives and visual design system
  - [x] 4.1 Implement GlowCard component
    - Create glassmorphism card with backdrop blur (8-20px), background opacity (0.03-0.15), gradient border glow
    - Implement hover scale animation (1.02-1.05) with ease/ease-out over 150-300ms
    - Support configurable glow colors: blue, purple, cyan, green, red
    - Implement optional 3D tilt effect on hover
    - _Requirements: 16.2, 16.3_

  - [x] 4.2 Implement Input component with floating label
    - Create input with floating label that animates on focus/filled state
    - Implement focus glow border (spread 1-4px, opacity 0.3-0.6) with 4.5:1 contrast ratio
    - Implement error state: red glow border + shake animation + error message text below
    - Implement success state: green glow
    - Implement show/hide password toggle for password fields
    - Clear error on user input change
    - Remove glow on blur, return to default border
    - _Requirements: 2.6, 2.7, 16.5, 16.6_

  - [x] 4.3 Implement Button component
    - Create button with variants: primary, outline, ghost
    - Support glow prop for neon glow effect
    - Support fullWidth prop
    - Implement hover/active states with appropriate animations
    - _Requirements: 16.1, 16.4_

  - [x] 4.4 Implement StatsCard component with count-up animation
    - Create stats card showing title, animated value, icon, and trend indicator
    - Integrate useCountUp hook for value animation
    - Show trend (up/down arrow + percentage)
    - Apply staggered entrance animation
    - Support prefix/suffix for value display
    - _Requirements: 7.1, 7.6_

  - [x] 4.5 Implement Badge, Toggle, and Modal components
    - Badge: severity indicators (info, warning, critical) with matching colors
    - Toggle: animated switch for settings with on/off states
    - Modal: glassmorphism overlay with enter/exit animations
    - _Requirements: 11.2, 16.1_

- [x] 5. Implement custom hooks and animation system
  - [x] 5.1 Implement useCountUp hook
    - Animate from 0 to target using easeOutQuart easing
    - Configurable duration (500-2000ms, default 1000ms)
    - Maintain value between 0 and target at all frames (monotonically non-decreasing)
    - Display exact target value on completion with matching decimal precision
    - Cancel animation frame on unmount to prevent memory leaks
    - Handle target=0 (display immediately, no animation)
    - Cancel and restart animation on target change
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ]* 5.2 Write property tests for Count-Up Hook
    - **Property 10: Count-Up Bounds and Monotonicity** — For any target T and progress values t1 < t2, value at t1 <= value at t2, all values in [0, T]
    - **Property 11: Count-Up Completion** — When progress = 1.0, returned value equals target
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**

  - [x] 5.3 Implement useScrollReveal hook
    - Use IntersectionObserver with threshold 0.1 and rootMargin "0px 0px -50px 0px"
    - Transition isVisible from false to true exactly once
    - Stop observing element after first reveal
    - Clean up observer on unmount
    - _Requirements: 4.5, 4.6_

  - [ ]* 5.4 Write property tests for Scroll Reveal
    - **Property 13: Scroll Reveal One-Time Transition** — isVisible transitions false→true exactly once and never reverts
    - **Validates: Requirement 4.6**

  - [x] 5.5 Implement PageWrapper with AnimatePresence transitions
    - Wrap all pages with Framer Motion enter/exit animations
    - Support variants: fade, slideUp, slideLeft, scale (default: fade)
    - Complete animations within 200-500ms
    - Handle AnimatePresence exit before enter
    - Cancel in-progress animation on new navigation
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.7_

  - [ ]* 5.6 Write property tests for Page Transition Variants
    - **Property 12: Page Transition Variant Validity** — For any valid variant, return motion props with initial, animate, exit states and duration 200-500ms
    - **Validates: Requirements 4.3, 4.4**

- [x] 6. Implement layout components
  - [x] 6.1 Implement Sidebar component
    - Create collapsible sidebar with navigation items and Lucide icons
    - Implement glowing active state for current route
    - Collapse to icon-only mode on toggle
    - Collapse to hamburger menu on mobile (< 768px)
    - Animate expand/collapse transitions
    - _Requirements: 12.1_

  - [x] 6.2 Implement Navbar and main layout structure
    - Create top navbar with user avatar, notifications indicator, and sign-out button
    - Create main layout component combining Sidebar + Navbar + content area
    - Apply responsive grid: 1-col (< 768px), 2-col (768-1024px), 4-col (> 1024px)
    - _Requirements: 12.2, 12.3, 12.4_

- [x] 7. Checkpoint - Ensure UI components and hooks tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement effect components and demo data
  - [x] 8.1 Implement ParticleBackground component
    - Integrate @tsparticles/react with variants: lightning, stars, network, snow
    - Implement mouse interaction (attract/repel within 120px radius)
    - Implement density settings (low, medium, high particle count)
    - Clean up particle instance on unmount (cancel animation frames, destroy instance)
    - Graceful degradation to static gradient if canvas/WebGL not supported
    - Throttle rendering on low-end devices
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

  - [x] 8.2 Implement LightningBolt effect component
    - Create animated lightning/bolt SVG icon with pulse animation
    - Apply neon glow effect matching theme cyan color
    - _Requirements: 6.1, 16.1_

  - [x] 8.3 Implement Demo Data Generator module
    - Create `generateDemoData(type, count)` supporting timeseries, distribution, costs, activity
    - Timeseries: chronologically ordered, realistic CPU/memory/network/disk values
    - Distribution: values within realistic cloud metric ranges
    - Activity: timestamps in descending order with type, message, severity
    - Return exactly `count` items for any valid count (1-1000)
    - All numeric values within defined min/max bounds per metric type
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

  - [ ]* 8.4 Write property tests for Demo Data Generator
    - **Property 18: Demo Data Count Accuracy** — For any valid type and count N in [1, 1000], return exactly N data points
    - **Property 19: Demo Data Ordering** — Timeseries ascending, activity descending
    - **Property 20: Demo Data Value Bounds** — All numeric values within defined bounds
    - **Validates: Requirements 13.1, 13.2, 13.3, 13.4, 13.5**

- [x] 9. Implement chart components
  - [x] 9.1 Implement themed chart wrappers (LineChart, BarChart, DonutChart)
    - Create LineChart wrapper around Recharts with dark theme, accent colors, animated entrance
    - Create BarChart wrapper with stacked option and theme styling
    - Create DonutChart wrapper with inner/outer radius and glow on hover
    - Implement custom glassmorphism-styled tooltips
    - Support responsive sizing
    - _Requirements: 7.2, 7.3, 16.1_

  - [x] 9.2 Implement Gauge component
    - Create circular SVG progress indicator with value/unit in center
    - Implement threshold-based glow colors: green (below warning), yellow/amber (warning to critical), red (at/above critical)
    - Animate fill arc from 0 to target on mount and between values on change (within 500ms)
    - Support sizes: sm, md, lg
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [ ]* 9.3 Write property tests for Gauge threshold colors
    - **Property 15: Gauge Threshold Color Mapping** — Below warning = green, between warning and critical = yellow, at/above critical = red
    - **Validates: Requirements 8.2, 8.3, 8.4**

- [x] 10. Implement pages - Landing and Auth
  - [x] 10.1 Implement Landing Page
    - Render ParticleBackground with lightning variant and interactive mouse tracking
    - Play hero entrance animation (opacity 0→1, translateY 20px→0, 800ms)
    - Display "Cloud Guardian" title with neon glow, tagline, and Sign In / Sign Up CTA buttons
    - Ensure text and buttons are above particle canvas layer (z-index)
    - Wire CTA buttons to navigate to `/signin` and `/signup` with fade-and-slide transition
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [x] 10.2 Implement Sign In page
    - Render glassmorphism card with Input components for email and password
    - Implement form submission with validation, error display (red glow + shake)
    - Show password toggle on password field
    - Display error toast sliding from right on auth failure
    - Navigate to Dashboard on successful authentication
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.2, 2.3, 2.6, 15.1, 15.2_

  - [x] 10.3 Implement Sign Up page
    - Render glassmorphism card with Input components for name, email, password, confirmPassword
    - Implement full form validation with all rules (name length, alphanumeric, email format, password strength, password match)
    - Show error states with animated feedback per field
    - Handle duplicate email error
    - Navigate to Dashboard on successful sign-up
    - _Requirements: 1.8, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

- [x] 11. Implement pages - Dashboard
  - [x] 11.1 Implement Dashboard page
    - Display 4 stats cards (total resources, active alerts, uptime %, cost savings) with count-up animation (2000ms)
    - Render staggered entrance animations (100ms delay between cards)
    - Render resource usage line charts (CPU, memory, network, disk) with dark theme + accent colors
    - Render cost breakdown bar chart and resource distribution donut chart
    - Display activity feed showing 20 most recent events with type, message, timestamp, severity
    - Implement skeleton shimmer loading states for all data-dependent components
    - Handle empty dataset: show "No data available" message, stats fallback to 0
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 15.3, 15.5_

- [x] 12. Implement pages - Monitoring
  - [x] 12.1 Implement Monitoring page
    - Render metric gauges for CPU, memory, network, disk using Gauge component
    - Implement Health Calculator: return worst-case severity across all metrics
    - Display overall health status indicator
    - Render service health table: name, status (operational/degraded/outage), uptime %, response time (ms)
    - Display alert events list with severity badges
    - Handle no-data state with "No data available" message
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9_

  - [ ]* 12.2 Write property tests for Health Calculator
    - **Property 14: Health Status Worst-Case Escalation** — Any critical metric → "critical"; no critical but any warning → "warning"; all below warning → "healthy"
    - **Validates: Requirements 8.6, 8.7**

- [x] 13. Implement pages - Resources
  - [x] 13.1 Implement Resource Filter logic
    - Implement `filterResources(resources, filter)` function
    - Support type, provider, status, tag (ALL specified tags required), and search filters
    - Search: case-insensitive substring match on name, type, region (trimmed, 1-100 chars)
    - Combined filters are conjunctive (AND logic)
    - Return subset without mutating original array, maintain original ordering
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8_

  - [ ]* 13.2 Write property tests for Resource Filter
    - **Property 16: Resource Filter Subset Invariant** — Result is subset of input, original not mutated, relative ordering preserved
    - **Property 17: Resource Filter Correctness** — Every result item satisfies ALL active filter criteria
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8**

  - [x] 13.3 Implement Resources page UI
    - Create filter controls (dropdowns for type, provider, status; tag selector; search input)
    - Implement grid/table view toggle (default: grid)
    - Grid view: GlowCards with 3D tilt showing name, type, provider, status, region
    - Table view: tabular layout with columns for name, type, provider, status, region, cost, tags
    - Display empty state message when no resources match filters
    - Wire filter state to filterResources function with animated results
    - _Requirements: 9.9, 9.10, 9.11, 9.12_

- [x] 14. Implement pages - Analytics and Profile
  - [x] 14.1 Implement Analytics page
    - Render KPI cards with sparkline mini-charts and trend indicators
    - Implement comparison views (current vs previous period with percentage change)
    - Render heatmap visualization (activity intensity by day and hour)
    - Implement date range selection with presets (7d, 30d, 90d, custom)
    - Update all charts when date range changes
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [x] 14.2 Implement Profile page
    - Display user name, email, role, avatar (or initials placeholder), account creation date
    - Render setting toggles: notifications, dark mode, two-factor auth
    - Persist settings to same storage medium used during auth (within 1 second)
    - Show visual confirmation on successful save
    - Handle storage unavailability: show error, revert toggle
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [x] 15. Integration, error handling, and polish
  - [x] 15.1 Wire all pages with PageWrapper transitions and responsive layout
    - Wrap every page in PageWrapper with AnimatePresence
    - Ensure Sidebar, Navbar, and content area work at all breakpoints
    - Verify navigation between all routes triggers proper enter/exit animations
    - Verify responsive grid layouts: 1-col, 2-col, 4-col at correct breakpoints
    - _Requirements: 4.1, 4.2, 12.1, 12.2, 12.3, 12.4_

  - [x] 15.2 Implement error handling and loading states
    - Implement error toast component (slides in from right)
    - Implement form shake animation on auth failure
    - Implement skeleton shimmer component for loading states
    - Add "No data available" fallback states to all chart/data areas
    - Verify storage unavailability warning and in-memory fallback
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_

  - [ ]* 15.3 Write integration tests for authentication flow
    - Test full sign-up → sign-in → dashboard → sign-out flow
    - Test route protection (unauthenticated redirect, authenticated access)
    - Test session restoration from stored token
    - _Requirements: 1.1, 1.4, 1.5, 1.7, 3.1, 3.2_

- [x] 16. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The project uses TypeScript throughout with strict mode enabled
- All components should follow the dark theme with electric blue, purple, and cyan accents
- Use fast-check for property-based testing with vitest as the test runner

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["2.1", "2.5", "4.1", "4.2", "4.3", "5.1", "5.3"] },
    { "id": 3, "tasks": ["2.2", "2.3", "2.4", "2.6", "2.7", "4.4", "4.5", "5.2", "5.4", "5.5", "8.3"] },
    { "id": 4, "tasks": ["2.8", "5.6", "6.1", "6.2", "8.1", "8.2", "8.4"] },
    { "id": 5, "tasks": ["9.1", "9.2", "13.1"] },
    { "id": 6, "tasks": ["9.3", "10.1", "10.2", "10.3", "13.2"] },
    { "id": 7, "tasks": ["11.1", "12.1", "13.3", "14.1", "14.2"] },
    { "id": 8, "tasks": ["12.2", "15.1", "15.2"] },
    { "id": 9, "tasks": ["15.3"] }
  ]
}
```
