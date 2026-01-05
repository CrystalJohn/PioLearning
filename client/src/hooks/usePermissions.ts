import { useUser, AppRole } from '@/contexts/UserContext';
import { Permission, hasPermission, getAllPermissions, canAccessAdmin, canManageUsers } from '@/lib/permissions';

export function usePermissions() {
  const { user } = useUser();
  const roles = user?.roles || [];

  return {
    // Check single permission
    can: (permission: Permission): boolean => {
      return hasPermission(roles, permission);
    },

    // Check multiple permissions (all must be true)
    canAll: (permissions: Permission[]): boolean => {
      return permissions.every(perm => hasPermission(roles, perm));
    },

    // Check multiple permissions (any can be true)
    canAny: (permissions: Permission[]): boolean => {
      return permissions.some(perm => hasPermission(roles, perm));
    },

    // Get all user permissions
    permissions: getAllPermissions(roles),

    // Convenience methods
    canAccessAdmin: canAccessAdmin(roles),
    canManageUsers: canManageUsers(roles),
    
    // Role checks
    isAdmin: roles.includes('admin'),
    isEditor: roles.includes('editor'),
    isAdminOrEditor: roles.includes('admin') || roles.includes('editor'),
    
    // Get current roles
    roles,
  };
}
