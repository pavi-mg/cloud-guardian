import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Shield, Mail, Calendar, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { GlowCard } from '@/components/ui/GlowCard';
import { Toggle } from '@/components/ui/Toggle';
import { useAuth } from '@/hooks/useAuth';
import type { UserSettings } from '@/types';

// --- Storage helpers ---

const AUTH_USER_KEY = 'cloud_guardian_auth_user';
const AUTH_STORAGE_TYPE_KEY = 'cloud_guardian_storage_type';

function getAuthStorage(): Storage | null {
  try {
    const storageType = window.localStorage.getItem(AUTH_STORAGE_TYPE_KEY);
    if (storageType === 'session') {
      const testKey = '__cg_test__';
      window.sessionStorage.setItem(testKey, '1');
      window.sessionStorage.removeItem(testKey);
      return window.sessionStorage;
    }
    // Default to localStorage
    const testKey = '__cg_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

// --- Role badge colors ---

const roleBadgeColors: Record<string, string> = {
  admin: 'bg-accent-purple/20 text-accent-purple border-accent-purple/40',
  editor: 'bg-accent-cyan/20 text-accent-cyan border-accent-cyan/40',
  viewer: 'bg-accent-blue/20 text-accent-blue border-accent-blue/40',
};

// --- Profile Page ---

export default function Profile() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings>({
    notifications: true,
    darkMode: true,
    twoFactorAuth: false,
  });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'error'>('idle');
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize settings from user on mount
  useEffect(() => {
    if (user?.settings) {
      setSettings(user.settings);
    }
  }, [user]);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const showFeedback = useCallback((status: 'saved' | 'error') => {
    setSaveStatus(status);
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus('idle');
    }, 2000);
  }, []);

  const handleToggle = useCallback(
    (key: keyof UserSettings, value: boolean) => {
      const previousSettings = { ...settings };
      const updatedSettings = { ...settings, [key]: value };

      // Optimistically update the UI
      setSettings(updatedSettings);

      // Persist to storage
      const storage = getAuthStorage();
      if (!storage) {
        // Storage unavailable — revert toggle and show error
        setSettings(previousSettings);
        showFeedback('error');
        return;
      }

      try {
        const userJson = storage.getItem(AUTH_USER_KEY);
        if (userJson) {
          const storedUser = JSON.parse(userJson);
          storedUser.settings = updatedSettings;
          storage.setItem(AUTH_USER_KEY, JSON.stringify(storedUser));
        }
        showFeedback('saved');
      } catch {
        // Storage write failed — revert toggle and show error
        setSettings(previousSettings);
        showFeedback('error');
      }
    },
    [settings, showFeedback]
  );

  if (!user) {
    return (
      <MainLayout>
        <PageWrapper animationVariant="slideUp" className="col-span-full">
          <div className="flex items-center justify-center min-h-[60vh]">
            <p className="text-gray-400">Loading profile...</p>
          </div>
        </PageWrapper>
      </MainLayout>
    );
  }

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const lastLogin = new Date(user.lastLogin).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <MainLayout>
      <PageWrapper animationVariant="slideUp" className="col-span-full">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Page heading */}
          <motion.h1
            className="text-2xl md:text-3xl font-bold text-white"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            Profile
          </motion.h1>

          {/* Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <GlowCard glowColor="purple" className="p-6 md:p-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                {/* Avatar with glowing ring */}
                <div className="relative">
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-accent-purple via-accent-blue to-accent-cyan flex items-center justify-center ring-4 ring-accent-purple/30 shadow-[0_0_20px_rgba(139,92,246,0.3)]">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={`${user.name} avatar`}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl md:text-3xl font-bold text-white">
                        {initials}
                      </span>
                    )}
                  </div>
                </div>

                {/* User info */}
                <div className="flex-1 text-center sm:text-left space-y-3">
                  <div>
                    <h2 className="text-xl md:text-2xl font-semibold text-white flex items-center justify-center sm:justify-start gap-2">
                      <User className="w-5 h-5 text-accent-blue" />
                      {user.name}
                    </h2>
                    <div className="flex items-center justify-center sm:justify-start gap-2 mt-1 text-gray-400">
                      <Mail className="w-4 h-4" />
                      <span className="text-sm">{user.email}</span>
                    </div>
                  </div>

                  {/* Role badge */}
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <Shield className="w-4 h-4 text-gray-400" />
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        roleBadgeColors[user.role] || roleBadgeColors.viewer
                      }`}
                    >
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </div>

                  {/* Dates */}
                  <div className="flex flex-col sm:flex-row gap-3 text-sm text-gray-400">
                    <div className="flex items-center justify-center sm:justify-start gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>Member since {memberSince}</span>
                    </div>
                    <div className="flex items-center justify-center sm:justify-start gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>Last login {lastLogin}</span>
                    </div>
                  </div>
                </div>
              </div>
            </GlowCard>
          </motion.div>

          {/* Settings Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <GlowCard glowColor="blue" className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Settings</h3>

                {/* Save status indicator */}
                <AnimatePresence mode="wait">
                  {saveStatus === 'saved' && (
                    <motion.div
                      key="saved"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-1.5 text-accent-green"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Settings saved</span>
                    </motion.div>
                  )}
                  {saveStatus === 'error' && (
                    <motion.div
                      key="error"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-1.5 text-accent-red"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm font-medium">Could not save</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-5">
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <div>
                    <p className="text-sm font-medium text-white">Notifications</p>
                    <p className="text-xs text-gray-500">
                      Receive alerts and updates about your resources
                    </p>
                  </div>
                  <Toggle
                    checked={settings.notifications}
                    onChange={(val) => handleToggle('notifications', val)}
                    label="Notifications"
                  />
                </div>

                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <div>
                    <p className="text-sm font-medium text-white">Dark Mode</p>
                    <p className="text-xs text-gray-500">
                      Use dark theme throughout the application
                    </p>
                  </div>
                  <Toggle
                    checked={settings.darkMode}
                    onChange={(val) => handleToggle('darkMode', val)}
                    label="Dark Mode"
                  />
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-white">Two-Factor Authentication</p>
                    <p className="text-xs text-gray-500">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Toggle
                    checked={settings.twoFactorAuth}
                    onChange={(val) => handleToggle('twoFactorAuth', val)}
                    label="Two-Factor Authentication"
                  />
                </div>
              </div>
            </GlowCard>
          </motion.div>
        </div>
      </PageWrapper>
    </MainLayout>
  );
}
