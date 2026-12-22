'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Heart,
  Menu,
  X,
  LogOut,
  Home,
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  CalendarHeart,
  Crown,
  Settings,
  Users,
  ShieldCheck,
  Receipt,
  Ban,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/shared/PageLoader';
import { Button } from '@/components/ui/button';
import { cn, getInitials, getRoleDashboardPath } from '@/lib/utils';

const NAV_BY_ROLE = {
  vendor: [
    { href: '/dashboard/vendor', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/vendor/services', label: 'My Services', icon: Briefcase },
    { href: '/dashboard/vendor/add-service', label: 'Add Service', icon: PlusCircle },
    { href: '/dashboard/vendor/bookings', label: 'Booking Requests', icon: CalendarHeart },
    { href: '/dashboard/vendor/subscription', label: 'Subscription', icon: Crown },
    { href: '/dashboard/vendor/profile', label: 'Profile Settings', icon: Settings },
  ],
  customer: [
    { href: '/dashboard/customer', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/customer/bookings', label: 'My Bookings', icon: CalendarHeart },
    { href: '/dashboard/customer/profile', label: 'Profile Settings', icon: Settings },
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/admin/users', label: 'Manage Users', icon: Users },
    { href: '/dashboard/admin/services', label: 'Manage Services', icon: ShieldCheck },
    { href: '/dashboard/admin/transactions', label: 'Transactions', icon: Receipt },
    { href: '/dashboard/admin/profile', label: 'Profile Settings', icon: Settings },
  ],
};

export function DashboardShell({ allowedRole, children }) {
  const { user, loading, blockedError, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user && !blockedError) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user && !blockedError && allowedRole && user.role !== allowedRole) {
      toast.error(`You do not have permission to access the ${allowedRole} dashboard.`);
      router.replace(getRoleDashboardPath(user.role));
    }
  }, [user, loading, blockedError, allowedRole, pathname, router]);

  if (loading) {
    return <PageLoader fullScreen label="Loading your workspace..." />;
  }

  if (blockedError || user?.isBlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 text-center shadow-elegant">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Ban className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Account Suspended</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {blockedError || 'Your account has been suspended by an administrator and cannot access protected features.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="outline" asChild>
              <Link href="/">Go Home</Link>
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                await signOut();
                router.push('/sign-in');
              }}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!user || (allowedRole && user.role !== allowedRole)) {
    return <PageLoader fullScreen label="Redirecting to your dashboard..." />;
  }

  const navItems = NAV_BY_ROLE[user.role] || [];

  const handleLogout = async () => {
    await signOut();
    toast.success('Signed out successfully.');
    router.push('/');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-5 h-20 border-b border-border/80">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Heart className="h-4 w-4 fill-champagne-300 text-champagne-300" />
            </div>
            <div>
              <span className="font-serif text-xl font-bold text-wine-900">
                Wed<span className="text-champagne-600">Plan</span>
              </span>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {user.role} Portal
              </p>
            </div>
          </Link>
          <button
            className="lg:hidden rounded-lg p-1.5 hover:bg-muted"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav Items */}
        <nav className="p-4 space-y-1.5">
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-foreground/80 hover:bg-wine-50 hover:text-wine-900'
                )}
              >
                <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-champagne-200' : 'text-primary/80')} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer user card */}
      <div className="border-t border-border/80 p-4 space-y-3">
        <div className="flex items-center gap-3 rounded-xl bg-ivory p-3 border border-border/60">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover ring-2 ring-champagne-200"
            />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-wine-100 text-xs font-bold text-wine-800">
              {getInitials(user.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize truncate">
              {user.role === 'vendor'
                ? `${user.subscriptionPlan || 'free'} vendor`
                : user.role}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" asChild className="w-full">
            <Link href="/">
              <Home className="h-3.5 w-3.5" /> Site
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-border bg-white sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/45" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-72 bg-white shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-ivory/90 px-4 sm:px-8 backdrop-blur-md lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-white"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-xl font-bold text-wine-900">
            Wed<span className="text-champagne-600">Plan</span>
          </span>
          <Link href="/" className="text-xs font-medium text-primary hover:underline">
            Home
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
