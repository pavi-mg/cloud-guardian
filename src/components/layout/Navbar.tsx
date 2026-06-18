import { Bell, LogOut, Menu } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

export interface NavbarProps {
  onMenuToggle: () => void;
  notificationCount?: number;
}

export function Navbar({ onMenuToggle, notificationCount = 3 }: NavbarProps) {
  const { user, signOut } = useAuth();

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '??';

  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-white/10 bg-dark-800/60 backdrop-blur-lg">
      {/* Left side: hamburger menu (mobile) */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Right side: notifications, user, sign-out */}
      <div className="flex items-center gap-3">
        {/* Notifications bell */}
        <button
          className="relative p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          aria-label={`Notifications${notificationCount > 0 ? ` (${notificationCount} unread)` : ''}`}
        >
          <Bell className="w-5 h-5" />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] font-bold text-white bg-accent-red rounded-full">
              {notificationCount > 99 ? '99+' : notificationCount}
            </span>
          )}
        </button>

        {/* User avatar and name */}
        <div className="flex items-center gap-2">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-8 h-8 rounded-full border border-white/20 object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-electric-blue to-electric-purple flex items-center justify-center text-xs font-bold text-white">
              {initials}
            </div>
          )}
          <span className="hidden md:block text-sm font-medium text-gray-200 max-w-[120px] truncate">
            {user?.name ?? 'User'}
          </span>
        </div>

        {/* Sign out button */}
        <button
          onClick={signOut}
          className={cn(
            'p-2 rounded-lg text-gray-400 hover:text-accent-red hover:bg-accent-red/10 transition-colors',
          )}
          aria-label="Sign out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
