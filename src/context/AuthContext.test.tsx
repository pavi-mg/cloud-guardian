import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import React from 'react';
import { AuthProvider } from './AuthContext';
import { useAuth } from '@/hooks/useAuth';

function wrapper({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe('AuthContext', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('starts with loading true then resolves to unauthenticated', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
  });

  it('authenticates with valid credentials', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.authenticate({
        email: 'alex@cloudguardian.io',
        password: 'Admin123',
        rememberMe: true,
      });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).not.toBeNull();
    expect(result.current.user!.email).toBe('alex@cloudguardian.io');
    expect(result.current.token).not.toBeNull();
    expect(result.current.error).toBeNull();
  });

  it('returns "User not found" for unknown email', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.authenticate({
        email: 'unknown@test.com',
        password: 'anything',
      });
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.error).toBe('User not found');
  });

  it('returns "Invalid password" for wrong password', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.authenticate({
        email: 'alex@cloudguardian.io',
        password: 'WrongPassword1',
      });
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.error).toBe('Invalid password');
  });

  it('stores token in localStorage when rememberMe is true', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.authenticate({
        email: 'alex@cloudguardian.io',
        password: 'Admin123',
        rememberMe: true,
      });
    });

    expect(window.localStorage.getItem('cloud_guardian_auth_token')).not.toBeNull();
  });

  it('stores token in sessionStorage when rememberMe is false', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.authenticate({
        email: 'alex@cloudguardian.io',
        password: 'Admin123',
        rememberMe: false,
      });
    });

    expect(window.sessionStorage.getItem('cloud_guardian_auth_token')).not.toBeNull();
  });

  it('signOut clears state and storage', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.authenticate({
        email: 'alex@cloudguardian.io',
        password: 'Admin123',
        rememberMe: true,
      });
    });

    expect(result.current.isAuthenticated).toBe(true);

    act(() => {
      result.current.signOut();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(window.localStorage.getItem('cloud_guardian_auth_token')).toBeNull();
  });

  it('signUp rejects duplicate email', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.signUp({
        name: 'Test User',
        email: 'alex@cloudguardian.io',
        password: 'NewPass123',
        confirmPassword: 'NewPass123',
      });
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.error).toBe('An account with this email is already registered');
  });

  it('signUp succeeds with new email', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.signUp({
        name: 'New User',
        email: 'newuser@test.com',
        password: 'Secure123',
        confirmPassword: 'Secure123',
      });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user!.email).toBe('newuser@test.com');
    expect(result.current.user!.name).toBe('New User');
    expect(result.current.token).not.toBeNull();
  });

  it('restores session from localStorage on mount', async () => {
    // Pre-populate storage
    const mockUser = {
      id: 'usr-001',
      name: 'Alex Morgan',
      email: 'alex@cloudguardian.io',
      role: 'admin',
      createdAt: '2024-01-15T08:00:00Z',
      lastLogin: '2024-11-01T14:30:00Z',
      settings: { notifications: true, darkMode: true, twoFactorAuth: false },
    };
    window.localStorage.setItem('cloud_guardian_auth_token', 'cg-test-token');
    window.localStorage.setItem('cloud_guardian_auth_user', JSON.stringify(mockUser));

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user!.email).toBe('alex@cloudguardian.io');
    expect(result.current.token).toBe('cg-test-token');
  });

  it('throws when useAuth is used without AuthProvider', () => {
    expect(() => {
      renderHook(() => useAuth());
    }).toThrow('useAuth must be used within an AuthProvider');
  });
});
