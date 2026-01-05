import { ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import { Permission } from '@/lib/permissions';
import { AppRole } from '@/contexts/UserContext';

interface RequirePermissionProps {
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean;
  role?: AppRole;
  roles?: AppRole[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function RequirePermission({
  permission,
  permissions,
  requireAll = false,
  role,
  roles,
  fallback = null,
  children,
}: RequirePermissionProps) {
  const { can, canAll, canAny, roles: userRoles } = usePermissions();

  // Check role-based access
  if (role && !userRoles.includes(role)) {
    return <>{fallback}</>;
  }

  if (roles && roles.length > 0) {
    const hasAnyRole = roles.some(r => userRoles.includes(r));
    if (!hasAnyRole) {
      return <>{fallback}</>;
    }
  }

  // Check permission-based access
  if (permission && !can(permission)) {
    return <>{fallback}</>;
  }

  if (permissions && permissions.length > 0) {
    const hasAccess = requireAll ? canAll(permissions) : canAny(permissions);
    if (!hasAccess) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}

// Convenience components
export function AdminOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RequirePermission role="admin" fallback={fallback}>
      {children}
    </RequirePermission>
  );
}

export function EditorOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <RequirePermission roles={['admin', 'editor']} fallback={fallback}>
      {children}
    </RequirePermission>
  );
}

export function CanView({ 
  permission, 
  children, 
  fallback 
}: { 
  permission: Permission; 
  children: ReactNode; 
  fallback?: ReactNode;
}) {
  return (
    <RequirePermission permission={permission} fallback={fallback}>
      {children}
    </RequirePermission>
  );
}
