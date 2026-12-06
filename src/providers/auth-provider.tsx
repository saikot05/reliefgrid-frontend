'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  login as apiLogin,
  logout as apiLogout,
  me as apiMe,
  register as apiRegister,
  type AuthUser,
  type EffectiveRole,
  type LoginInput,
  type RegisterInput,
  type UserMembership,
} from '@/lib/api/auth';
import {
  refreshAccessToken,
  setAccessToken,
  setOnUnauthorized,
} from '@/lib/api/client';

interface AuthContextValue {
  user: AuthUser | null;
  memberships: UserMembership[];
  role: EffectiveRole | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function deriveEffectiveRole(
  user: AuthUser | null,
  memberships: UserMembership[],
): EffectiveRole | null {
  if (!user) {
    return null;
  }
  if (user.global_role === 'SYSTEM_ADMIN') {
    return 'SYSTEM_ADMIN';
  }
  const activeMembership = memberships.find((m) => m.is_active);
  if (activeMembership) {
    return activeMembership.role;
  }
  return user.global_role;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [memberships, setMemberships] = useState<UserMembership[]>([]);
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setMemberships([]);
  }, []);

  const refreshUser = useCallback(async () => {
    const data = await apiMe();
    setUser(data.user);
    setMemberships(data.memberships ?? []);
  }, []);

  useEffect(() => {
    setOnUnauthorized(clearAuth);
    return () => setOnUnauthorized(null);
  }, [clearAuth]);

  // Silent refresh on initial page load
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const token = await refreshAccessToken();
        if (!token) {
          if (active) {
            clearAuth();
          }
          return;
        }
        const data = await apiMe();
        if (active) {
          setUser(data.user);
          setMemberships(data.memberships ?? []);
        }
      } catch {
        if (active) {
          clearAuth();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void bootstrap();
    return () => {
      active = false;
    };
  }, [clearAuth]);

  const login = useCallback(
    async (input: LoginInput) => {
      await apiLogin(input);
      await refreshUser();
    },
    [refreshUser],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      await apiRegister(input);
      await refreshUser();
    },
    [refreshUser],
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const role = useMemo(
    () => deriveEffectiveRole(user, memberships),
    [user, memberships],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      memberships,
      role,
      loading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, memberships, role, loading, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
