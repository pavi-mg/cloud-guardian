import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Activity,
  Server,
  BarChart3,
  UserCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  path: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'monitoring', label: 'Monitoring', icon: Activity, path: '/monitoring' },
  { id: 'resources', label: 'Resources', icon: Server, path: '/resources' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { id: 'profile', label: 'Profile', icon: UserCircle, path: '/profile' },
];

export interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const sidebarVariants = {
    expanded: { width: 240 },
    collapsed: { width: 72 },
  };

  return (
    <motion.aside
      variants={sidebarVariants}
      animate={isCollapsed ? 'collapsed' : 'expanded'}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="relative h-full bg-dark-800/60 backdrop-blur-lg border-r border-white/10 flex flex-col shrink-0 overflow-hidden"
    >
      {/* Logo / header area */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-gradient-blue flex items-center justify-center shrink-0">
          <span className="text-white text-xs font-bold">CG</span>
        </div>
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="text-sm font-semibold text-white whitespace-nowrap overflow-hidden"
            >
              Cloud Guardian
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation items */}
      <nav className="flex flex-col gap-1 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <Link
              key={item.id}
              to={item.path}
              className={cn(
                'relative flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-200',
                'hover:bg-white/5',
                isCollapsed && 'justify-center',
                active
                  ? 'bg-white/5 text-electric-blue'
                  : 'text-gray-400 hover:text-gray-200'
              )}
              title={isCollapsed ? item.label : undefined}
            >
              {/* Glowing active left border */}
              {active && (
                <motion.div
                  layoutId="sidebar-active-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-8 rounded-r-full bg-electric-blue shadow-glow-blue"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}

              <Icon
                size={20}
                className={cn(
                  'shrink-0 transition-colors duration-200',
                  active && 'drop-shadow-[0_0_6px_rgba(0,212,255,0.6)]'
                )}
              />

              <AnimatePresence mode="wait">
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      'text-sm font-medium whitespace-nowrap overflow-hidden',
                      active && 'text-electric-blue'
                    )}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle button */}
      <div className="mt-auto px-3 py-4 border-t border-white/5">
        <button
          onClick={onToggle}
          className={cn(
            'flex items-center gap-2 w-full px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors',
            isCollapsed && 'justify-center'
          )}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="text-sm whitespace-nowrap overflow-hidden"
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
