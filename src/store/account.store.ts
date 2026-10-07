import { create } from 'zustand';
import { authApi, IAuthUser } from '~/api/auth';
import { roleApi } from '~/api/role';
import { MES_ROLES, MesRole } from '~/common/enums/role.enum';
import { useAccessStore } from './access.store';

const ACCESS_TOKEN_KEY = 'mes_access_token';
const REFRESH_TOKEN_KEY = 'mes_refresh_token';
const ACTIVE_ROLE_KEY = 'mes_active_role';

interface AccountState {
  user: IAuthUser | null;
  token: string;
  refreshToken: string;
  activeRole: MesRole;
  isInitialized: boolean;
  isLoading: boolean;
}

interface AccountAction {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<string | null>;
  initAuth: () => Promise<void>;
  switchRole: (role: MesRole) => Promise<void>;
  setTokens: (accessToken: string, refreshToken?: string) => void;
  hasScope: (scope: string | string[]) => boolean;
  hasRole: (role: string | string[]) => boolean;
  hasAnyScope: (scopes: string[]) => boolean;
  hasAllScopes: (scopes: string[]) => boolean;
  reset: () => void;
}

const getStoredAccessToken = (): string => {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

const getStoredRefreshToken = (): string => {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

const getStoredRole = (): MesRole => {
  try {
    const role = localStorage.getItem(ACTIVE_ROLE_KEY);
    if (role && Object.values(MES_ROLES).includes(role as MesRole)) {
      return role as MesRole;
    }
  } catch {}
  return MES_ROLES.ADMIN;
};

export const useAccountStore = create<AccountState & AccountAction>((set, get) => ({
  user: null,
  token: getStoredAccessToken(),
  refreshToken: getStoredRefreshToken(),
  activeRole: getStoredRole(),
  isInitialized: false,
  isLoading: false,

  setTokens: (accessToken: string, refreshToken?: string) => {
    try {
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      if (refreshToken) {
        localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      }
    } catch {}
    set({
      token: accessToken,
      refreshToken: refreshToken || get().refreshToken,
    });
  },

  login: async (email: string, password: string): Promise<boolean> => {
    set({ isLoading: true });
    try {
      const res = await authApi.login({ email, password });
      try {
        localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
        localStorage.setItem(ACTIVE_ROLE_KEY, res.user.role);
      } catch {}

      set({
        token: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
        activeRole: (res.user.role as MesRole) || MES_ROLES.ADMIN,
        isLoading: false,
        isInitialized: true,
      });

      useAccessStore.getState().refreshMenu();

      return true;
    } catch (error) {
      console.error('[login] Error logging in:', error);
      set({ isLoading: false });
      throw error;
    }
  },

  refreshAuth: async (): Promise<string | null> => {
    const refreshToken = get().refreshToken || getStoredRefreshToken();
    if (!refreshToken) {
      get().reset();
      return null;
    }

    try {
      const res = await authApi.refresh({ refreshToken });
      try {
        localStorage.setItem(ACCESS_TOKEN_KEY, res.accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
      } catch {}

      set({
        token: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
        activeRole: (res.user.role as MesRole) || get().activeRole,
      });

      return res.accessToken;
    } catch (error) {
      console.warn('[refreshAuth] Refresh token expired or invalid:', error);
      get().reset();
      return null;
    }
  },

  logout: async () => {
    const refreshToken = get().refreshToken || getStoredRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout({ refreshToken });
      }
    } catch (error) {
      console.warn('[logout] Error revoking token on server:', error);
    } finally {
      get().reset();
      window.location.href = '/login';
    }
  },

  initAuth: async () => {
    const token = get().token || getStoredAccessToken();
    const refreshToken = get().refreshToken || getStoredRefreshToken();

    if (!token && !refreshToken) {
      set({ isInitialized: true, isLoading: false });
      return;
    }

    set({ isLoading: true });
    try {
      // 1. Thử xác thực Access Token hiện tại qua /api/client/auth/me
      if (token) {
        try {
          const me = await authApi.getMe();
          set({
            user: me,
            activeRole: (me.role as MesRole) || get().activeRole,
            isInitialized: true,
            isLoading: false,
          });
          return;
        } catch {
          // Token có thể đã hết hạn (15m), tiếp tục thử refresh
        }
      }

      // 2. Thử làm mới token bằng Refresh Token
      if (refreshToken) {
        const newToken = await get().refreshAuth();
        if (newToken) {
          set({ isInitialized: true, isLoading: false });
          return;
        }
      }

      // 3. Cả 2 đều thất bại -> reset
      get().reset();
      set({ isInitialized: true, isLoading: false });
    } catch (error) {
      console.error('[initAuth] Auth init error:', error);
      get().reset();
      set({ isInitialized: true, isLoading: false });
    }
  },

  switchRole: async (role: MesRole) => {
    set({ isLoading: true });
    try {
      const tokenRes = await roleApi.getDevToken(role);
      try {
        localStorage.setItem(ACCESS_TOKEN_KEY, tokenRes.accessToken);
        localStorage.setItem(ACTIVE_ROLE_KEY, role);
      } catch {}

      set({
        token: tokenRes.accessToken,
        user: {
          id: tokenRes.user.sub,
          sub: tokenRes.user.sub,
          email: tokenRes.user.email || '',
          fullName: tokenRes.user.role || role,
          role: tokenRes.user.role || role,
          scopes: tokenRes.user.scopes || [],
        },
        activeRole: role,
        isLoading: false,
      });

      useAccessStore.getState().refreshMenu();
    } catch (error) {
      console.error('[switchRole] Failed to switch role:', error);
      set({ isLoading: false });
    }
  },

  hasScope: (scope: string | string[]) => {
    const { user } = get();
    if (!user || !user.scopes) return false;
    const targetScopes = Array.isArray(scope) ? scope : [scope];
    return targetScopes.every(s => user.scopes.includes(s));
  },

  hasRole: (role: string | string[]) => {
    const { user, activeRole } = get();
    const currentRole = user?.role || activeRole;
    if (!currentRole) return false;
    const targetRoles = Array.isArray(role) ? role : [role];
    return targetRoles.includes(currentRole);
  },

  hasAnyScope: (scopes: string[]) => {
    const { user } = get();
    if (!user || !user.scopes) return false;
    if (!scopes || scopes.length === 0) return true;
    return scopes.some(s => user.scopes.includes(s));
  },

  hasAllScopes: (scopes: string[]) => {
    const { user } = get();
    if (!user || !user.scopes) return false;
    if (!scopes || scopes.length === 0) return true;
    return scopes.every(s => user.scopes.includes(s));
  },

  reset: () => {
    try {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(ACTIVE_ROLE_KEY);
    } catch {}
    set({
      user: null,
      token: '',
      refreshToken: '',
      activeRole: MES_ROLES.ADMIN,
      isInitialized: true,
      isLoading: false,
    });
  },
}));
