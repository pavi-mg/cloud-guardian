import { User } from '@/types';

export interface DemoUser {
  user: User;
  password: string;
}

export const demoUsers: DemoUser[] = [
  {
    password: 'Admin123',
    user: {
      id: 'usr-001',
      name: 'Alex Morgan',
      email: 'alex@cloudguardian.io',
      avatar: undefined,
      role: 'admin',
      createdAt: '2024-01-15T08:00:00Z',
      lastLogin: '2024-11-01T14:30:00Z',
      settings: {
        notifications: true,
        darkMode: true,
        twoFactorAuth: false,
      },
    },
  },
  {
    password: 'Viewer99',
    user: {
      id: 'usr-002',
      name: 'Jordan Lee',
      email: 'jordan@cloudguardian.io',
      avatar: undefined,
      role: 'viewer',
      createdAt: '2024-03-22T10:15:00Z',
      lastLogin: '2024-10-28T09:00:00Z',
      settings: {
        notifications: true,
        darkMode: true,
        twoFactorAuth: true,
      },
    },
  },
  {
    password: 'Editor42',
    user: {
      id: 'usr-003',
      name: 'Sam Patel',
      email: 'sam@cloudguardian.io',
      avatar: undefined,
      role: 'editor',
      createdAt: '2024-06-10T16:45:00Z',
      lastLogin: '2024-10-30T11:20:00Z',
      settings: {
        notifications: false,
        darkMode: true,
        twoFactorAuth: false,
      },
    },
  },
];
