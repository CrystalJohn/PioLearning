import { AppRole } from '@/contexts/UserContext';

// Define granular permissions
export type Permission = 
  // Content Management
  | 'content:view'
  | 'content:create'
  | 'content:edit'
  | 'content:delete'
  | 'content:publish'
  
  // User Management
  | 'users:view'
  | 'users:edit'
  | 'users:delete'
  | 'users:manage_roles'
  
  // Analytics
  | 'analytics:view'
  | 'analytics:export'
  
  // Settings
  | 'settings:view'
  | 'settings:edit'
  
  // AI Features
  | 'ai:usage_view'
  | 'ai:generate_content';

// Role-Permission mapping
const rolePermissions: Record<AppRole, Permission[]> = {
  admin: [
    // Admin has all permissions
    'content:view', 'content:create', 'content:edit', 'content:delete', 'content:publish',
    'users:view', 'users:edit', 'users:delete', 'users:manage_roles',
    'analytics:view', 'analytics:export',
    'settings:view', 'settings:edit',
    'ai:usage_view', 'ai:generate_content',
  ],
  editor: [
    // Editor can manage content but not users/settings
    'content:view', 'content:create', 'content:edit', 'content:delete', 'content:publish',
    'analytics:view',
    'ai:generate_content',
  ],
  user: [
    // Regular users have limited access
    'content:view',
    'ai:generate_content',
  ],
};

// Permission descriptions for UI
export const permissionDescriptions: Record<Permission, { label: string; description: string }> = {
  'content:view': { label: 'View Content', description: 'View lessons, courses, and languages' },
  'content:create': { label: 'Create Content', description: 'Create new lessons and courses' },
  'content:edit': { label: 'Edit Content', description: 'Modify existing content' },
  'content:delete': { label: 'Delete Content', description: 'Remove content permanently' },
  'content:publish': { label: 'Publish Content', description: 'Make content visible to users' },
  'users:view': { label: 'View Users', description: 'See user profiles and statistics' },
  'users:edit': { label: 'Edit Users', description: 'Modify user information' },
  'users:delete': { label: 'Delete Users', description: 'Remove user accounts' },
  'users:manage_roles': { label: 'Manage Roles', description: 'Assign and revoke user roles' },
  'analytics:view': { label: 'View Analytics', description: 'Access dashboard statistics' },
  'analytics:export': { label: 'Export Analytics', description: 'Download analytics reports' },
  'settings:view': { label: 'View Settings', description: 'See application settings' },
  'settings:edit': { label: 'Edit Settings', description: 'Modify application settings' },
  'ai:usage_view': { label: 'View AI Usage', description: 'See AI usage statistics' },
  'ai:generate_content': { label: 'Generate AI Content', description: 'Use AI features to create content' },
};

// Role descriptions
export const roleDescriptions: Record<AppRole, { label: string; description: string; color: string }> = {
  admin: { 
    label: 'Administrator', 
    description: 'Full access to all features and settings',
    color: 'bg-red-500',
  },
  editor: { 
    label: 'Editor', 
    description: 'Can create and manage content',
    color: 'bg-blue-500',
  },
  user: { 
    label: 'User', 
    description: 'Standard learning access',
    color: 'bg-gray-500',
  },
};

// Check if a role has a specific permission
export function hasPermission(roles: AppRole[], permission: Permission): boolean {
  return roles.some(role => rolePermissions[role]?.includes(permission));
}

// Get all permissions for a role
export function getRolePermissions(role: AppRole): Permission[] {
  return rolePermissions[role] || [];
}

// Get all permissions for multiple roles
export function getAllPermissions(roles: AppRole[]): Permission[] {
  const allPerms = new Set<Permission>();
  roles.forEach(role => {
    getRolePermissions(role).forEach(perm => allPerms.add(perm));
  });
  return Array.from(allPerms);
}

// Check if user can access admin panel
export function canAccessAdmin(roles: AppRole[]): boolean {
  return roles.includes('admin') || roles.includes('editor');
}

// Check if user can manage other users
export function canManageUsers(roles: AppRole[]): boolean {
  return hasPermission(roles, 'users:manage_roles');
}
