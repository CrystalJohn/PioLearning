import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';
import { useUser } from '@/contexts/UserContext';
import { useSidebarContext } from '@/contexts/SidebarContext';
import { Skeleton } from '@/components/ui/skeleton';
import { TopLoader } from '@/components/ui/top-loader';

interface AppLayoutProps {
  children: ReactNode;
}

function LoadingSkeleton({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="min-h-screen bg-background">
      <TopLoader isLoading={true} />
      {/* Sidebar skeleton */}
      <div 
        className="fixed left-0 top-0 h-full border-r border-border bg-card/50"
        style={{ width: collapsed ? 72 : 256 }}
      >
        <div className="p-4 space-y-4">
          <Skeleton className="h-10 w-full" />
          <div className="space-y-2 mt-8">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      </div>
      
      {/* Main content skeleton */}
      <main
        className="min-h-screen transition-all duration-200"
        style={{ marginLeft: collapsed ? 72 : 256 }}
      >
        <div className="p-6 lg:p-8 space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </main>
    </div>
  );
}

export function AppLayout({ children }: AppLayoutProps) {
  const { isAuthenticated, isLoading } = useUser();
  const location = useLocation();
  const { collapsed } = useSidebarContext();

  // Pages that should not show the sidebar
  const publicPaths = ['/', '/auth', '/onboarding', '/welcome'];
  const isPublicPage = publicPaths.some((path) => location.pathname === path);

  if (isLoading) {
    // Show skeleton for app pages, simple loading for public pages
    if (!isPublicPage) {
      return <LoadingSkeleton collapsed={collapsed} />;
    }
    return <>{children}</>;
  }

  // Prevent accessing app pages without a session (avoids "missing sidebar" confusion)
  if (!isAuthenticated && !isPublicPage) {
    return <Navigate to="/auth" replace />;
  }

  if (!isAuthenticated || isPublicPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <main
        className="min-h-screen transition-all duration-200"
        style={{ marginLeft: collapsed ? 72 : 256 }}
      >
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
