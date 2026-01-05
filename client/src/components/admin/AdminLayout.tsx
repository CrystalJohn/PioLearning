import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Languages,
  BookOpen,
  FileText,
  Music,
  LogOut,
  ChevronLeft,
  Menu,
  Users,
  Settings,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/contexts/UserContext';
import { usePermissions } from '@/hooks/usePermissions';
import { Permission } from '@/lib/permissions';
import { useState } from 'react';

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  permission?: Permission;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { path: '/admin/languages', label: 'Languages', icon: Languages, permission: 'content:view' },
  { path: '/admin/courses', label: 'Courses', icon: BookOpen, permission: 'content:view' },
  { path: '/admin/lessons', label: 'Lessons', icon: FileText, permission: 'content:view' },
  { path: '/admin/audio', label: 'Audio', icon: Music, permission: 'content:view' },
  { path: '/admin/users', label: 'Users', icon: Users, permission: 'users:view', adminOnly: true },
  { path: '/admin/settings', label: 'Settings', icon: Settings, permission: 'settings:view', adminOnly: true },
];

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useUser();
  const { can, isAdmin, roles } = usePermissions();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path: string, exact = false) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 64 : 240 }}
        className="fixed left-0 top-0 h-screen border-r border-border/50 bg-card/50 backdrop-blur-sm flex flex-col z-50"
      >
        {/* Header */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-border/50">
          {!collapsed && (
            <Link to="/admin" className="font-semibold text-foreground">
              Admin Panel
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="h-8 w-8"
          >
            {collapsed ? <Menu className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map((item) => {
            // Check permission access
            if (item.permission && !can(item.permission)) return null;
            if (item.adminOnly && !isAdmin) return null;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive(item.path, item.exact)
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                )}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border/50">
          {!collapsed && user && (
            <div className="mb-3">
              <div className="text-xs text-muted-foreground truncate mb-1">
                {user.email}
              </div>
              <div className="flex gap-1">
                {roles.map(role => (
                  <Badge 
                    key={role} 
                    variant="secondary" 
                    className={cn(
                      "text-xs capitalize",
                      role === 'admin' && "bg-red-500/20 text-red-500",
                      role === 'editor' && "bg-blue-500/20 text-blue-500"
                    )}
                  >
                    {role}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size={collapsed ? 'icon' : 'sm'}
              onClick={handleLogout}
              className="w-full justify-start"
            >
              <LogOut className="h-4 w-4" />
              {!collapsed && <span className="ml-2">Logout</span>}
            </Button>
          </div>
          <Link
            to="/dashboard"
            className={cn(
              'flex items-center gap-2 mt-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors',
              collapsed && 'justify-center px-0'
            )}
          >
            <ChevronLeft className="h-3 w-3" />
            {!collapsed && 'Back to App'}
          </Link>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main
        className={cn(
          'flex-1 min-h-screen transition-all duration-200',
          collapsed ? 'ml-16' : 'ml-60'
        )}
      >
        <div className="p-6 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
