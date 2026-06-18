import React, { createContext, useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { AuthState, AuthCredentials, SignUpData, User } from '@/types';
import { demoUsers, DemoUser } from '@/data/demoUsers';

// --- Storage abstraction ---

interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function createInMemoryStorage(): StorageAdapter {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => { store.set(key, value); },
    removeItem: (key) => { store.delete(key); },
  };
}

function isStorageAvailable(storage: Storage): boolean {
  const testKey = '__cloud_guardian_storage_test__';
  try {
    storage.setItem(testKey, '1');
    storage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

// --- Auth action types ---

type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'SIGN_OUT' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOADING'; payload: boolean };

// --- Reducer ---

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return {
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        loading: false,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false,
        error: action.payload,
      };
    case 'SIGN_OUT':
      return {
        isAuthenticated: false,
        user: null,
        token: null,
        loading: false,
        error: null,
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

// --- Context value interface ---

export interface AuthContextValue extends AuthState {
  authenticate: (credentials: AuthCredentials) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => void;
  clearError: () => void;
  storageWarning: string | null;
}

// --- Context ---

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// --- Storage keys ---

const AUTH_TOKEN_KEY = 'cloud_guardian_auth_token';
const AUTH_USER_KEY = 'cloud_guardian_auth_user';
const AUTH_STORAGE_TYPE_KEY = 'cloud_guardian_storage_type';

// --- Helper: generate token ---

function generateToken(): string {
  return 'cg-' + crypto.randomUUID();
}

// --- Provider ---

export interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, {
    isAuthenticated: false,
    user: null,
    token: null,
    loading: true,
    error: null,
  });

  const storageWarningRef = useRef<string | null>(null);
  const localStorageAvailable = useRef<boolean>(false);
  const sessionStorageAvailable = useRef<boolean>(false);
  const inMemoryStorage = useRef<StorageAdapter>(createInMemoryStorage());

  // Registered users (demo users + runtime sign-ups stored in memory)
  const registeredUsers = useRef<DemoUser[]>([...demoUsers]);

  // Check storage availability on mount
  useEffect(() => {
    localStorageAvailable.current = isStorageAvailable(window.localStorage);
    sessionStorageAvailable.current = isStorageAvailable(window.sessionStorage);

    if (!localStorageAvailable.current && !sessionStorageAvailable.current) {
      storageWarningRef.current =
        'localStorage and sessionStorage are unavailable. Your session will not persist across page refreshes.';
      console.warn('[Cloud Guardian]', storageWarningRef.current);
    }
  }, []);

  // Get the appropriate storage adapter based on rememberMe preference
  const getStorage = useCallback((rememberMe: boolean): StorageAdapter => {
    if (rememberMe && localStorageAvailable.current) {
      return window.localStorage;
    }
    if (!rememberMe && sessionStorageAvailable.current) {
      return window.sessionStorage;
    }
    // Fallback: try whichever is available
    if (localStorageAvailable.current) return window.localStorage;
    if (sessionStorageAvailable.current) return window.sessionStorage;
    // Both unavailable — use in-memory fallback
    return inMemoryStorage.current;
  }, []);

  // Restore session on app load
  useEffect(() => {
    const restore = () => {
      try {
        // Check localStorage first, then sessionStorage, then in-memory
        let token: string | null = null;
        let userJson: string | null = null;

        if (localStorageAvailable.current) {
          token = window.localStorage.getItem(AUTH_TOKEN_KEY);
          userJson = window.localStorage.getItem(AUTH_USER_KEY);
        }

        if (!token && sessionStorageAvailable.current) {
          token = window.sessionStorage.getItem(AUTH_TOKEN_KEY);
          userJson = window.sessionStorage.getItem(AUTH_USER_KEY);
        }

        if (!token) {
          token = inMemoryStorage.current.getItem(AUTH_TOKEN_KEY);
          userJson = inMemoryStorage.current.getItem(AUTH_USER_KEY);
        }

        if (token && userJson) {
          const user: User = JSON.parse(userJson);
          dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
        } else {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } catch {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    restore();
  }, []);

  // Authenticate with email/password
  const authenticate = useCallback(
    async (credentials: AuthCredentials): Promise<void> => {
      dispatch({ type: 'AUTH_START' });

      // Simulate async operation
      await new Promise((resolve) => setTimeout(resolve, 300));

      const found = registeredUsers.current.find(
        (u) => u.user.email === credentials.email
      );

      if (!found) {
        dispatch({ type: 'AUTH_FAILURE', payload: 'User not found' });
        return;
      }

      if (found.password !== credentials.password) {
        dispatch({ type: 'AUTH_FAILURE', payload: 'Invalid password' });
        return;
      }

      const token = generateToken();
      const rememberMe = credentials.rememberMe ?? false;
      const storage = getStorage(rememberMe);

      // Update lastLogin
      const user: User = { ...found.user, lastLogin: new Date().toISOString() };

      storage.setItem(AUTH_TOKEN_KEY, token);
      storage.setItem(AUTH_USER_KEY, JSON.stringify(user));

      // Also store which storage type was used (for profile settings persistence)
      if (localStorageAvailable.current) {
        window.localStorage.setItem(AUTH_STORAGE_TYPE_KEY, rememberMe ? 'local' : 'session');
      }

      dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
    },
    [getStorage]
  );

  // Sign up with new user data
  const signUp = useCallback(
    async (data: SignUpData): Promise<void> => {
      dispatch({ type: 'AUTH_START' });

      // Simulate async operation
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Check for duplicate email
      const exists = registeredUsers.current.some(
        (u) => u.user.email === data.email
      );

      if (exists) {
        dispatch({
          type: 'AUTH_FAILURE',
          payload: 'An account with this email is already registered',
        });
        return;
      }

      // Create new user
      const newUser: User = {
        id: 'usr-' + Date.now().toString(36),
        name: data.name,
        email: data.email,
        avatar: undefined,
        role: 'viewer',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        settings: {
          notifications: true,
          darkMode: true,
          twoFactorAuth: false,
        },
      };

      // Register in memory
      registeredUsers.current.push({ user: newUser, password: data.password });

      const token = generateToken();
      const storage = getStorage(true); // Sign-up defaults to rememberMe

      storage.setItem(AUTH_TOKEN_KEY, token);
      storage.setItem(AUTH_USER_KEY, JSON.stringify(newUser));

      if (localStorageAvailable.current) {
        window.localStorage.setItem(AUTH_STORAGE_TYPE_KEY, 'local');
      }

      dispatch({ type: 'AUTH_SUCCESS', payload: { user: newUser, token } });
    },
    [getStorage]
  );

  // Sign out
  const signOut = useCallback(() => {
    // Clear all possible storage locations
    if (localStorageAvailable.current) {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      window.localStorage.removeItem(AUTH_USER_KEY);
      window.localStorage.removeItem(AUTH_STORAGE_TYPE_KEY);
    }
    if (sessionStorageAvailable.current) {
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
      window.sessionStorage.removeItem(AUTH_USER_KEY);
    }
    inMemoryStorage.current.removeItem(AUTH_TOKEN_KEY);
    inMemoryStorage.current.removeItem(AUTH_USER_KEY);

    dispatch({ type: 'SIGN_OUT' });
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      authenticate,
      signUp,
      signOut,
      clearError,
      storageWarning: storageWarningRef.current,
    }),
    [state, authenticate, signUp, signOut, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
