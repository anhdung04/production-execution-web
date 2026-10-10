import { useAccountStore } from '~/store/account.store';
import { MES_ROLES } from '~/common/enums/role.enum';

export function useAccess() {
  const {
    user,
    token,
    activeRole,
    isLoading,
    isInitialized,
    initAuth,
    switchRole,
    hasScope,
    hasRole,
    hasAnyScope,
    hasAllScopes,
    reset,
  } = useAccountStore();

  const isOperator = activeRole === MES_ROLES.OPERATOR;
  const isSupervisor = activeRole === MES_ROLES.SUPERVISOR;
  const isQuality = activeRole === MES_ROLES.QUALITY;
  const isAdmin = activeRole === MES_ROLES.ADMIN;

  return {
    user,
    token,
    activeRole,
    scopes: user?.scopes || [],
    isLoading,
    isInitialized,
    initAuth,
    switchRole,
    hasScope,
    hasRole,
    hasAnyScope,
    hasAllScopes,
    reset,
    isOperator,
    isSupervisor,
    isQuality,
    isAdmin,
  };
}
