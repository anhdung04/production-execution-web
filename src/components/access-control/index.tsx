import React, { ReactNode } from 'react';
import { useAccess } from '~/hooks';

export interface AccessControlProps {
  /**
   * Required scope(s) (e.g. 'production:manage', 'quality:approve')
   */
  scopes?: string | string[];

  /**
   * Required role(s) (e.g. 'MES_ADMIN', 'MES_SUPERVISOR')
   */
  roles?: string | string[];

  /**
   * Matching mode: 'all' (default, all specified must match) or 'any' (at least one matches)
   * @default 'all'
   */
  mode?: 'any' | 'all';

  /**
   * Content to display when authorized
   */
  children?: ReactNode;

  /**
   * Fallback content to display when permission check fails (e.g. tooltip, disabled badge, or null)
   * @default null
   */
  fallback?: ReactNode;
}

/**
 * AccessControl Component
 * Conditionally renders child elements based on user roles and OAuth2 scopes.
 *
 * @example
 * <AccessControl scopes={['quality:approve']} fallback={<Tag color="default">Chỉ xem</Tag>}>
 *   <Button type="primary" onClick={handleApprove}>Phê Duyệt Lô</Button>
 * </AccessControl>
 */
export function AccessControl({
  scopes,
  roles,
  mode = 'all',
  children,
  fallback = null,
}: AccessControlProps) {
  const { hasRole, hasAnyScope, hasAllScopes } = useAccess();

  if (!children) return null;

  // Check roles first if provided
  if (roles) {
    const roleList = Array.isArray(roles) ? roles : [roles];
    const isRoleAuthorized =
      mode === 'all'
        ? roleList.every(r => hasRole(r))
        : roleList.some(r => hasRole(r));

    if (!isRoleAuthorized) {
      return <>{fallback}</>;
    }
  }

  // Check scopes if provided
  if (scopes) {
    const scopeList = Array.isArray(scopes) ? scopes : [scopes];
    const isScopeAuthorized =
      mode === 'all' ? hasAllScopes(scopeList) : hasAnyScope(scopeList);

    if (!isScopeAuthorized) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}
