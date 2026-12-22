'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  X,
  LayoutDashboard,
  Settings,
  LogOut,
  Heart,
  Crown,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn, getInitials, getRoleDashboardPath } from '@/lib/utils';

export function Navbar() {
  const { user, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath = user ? getRoleDashboardPath(user.role) : '/dashboard';
  const profilePath = user ? `${dashboardPath}/profile` : '/sign-in';

  const handleLogout = async () => {
    await signOut();
    toast.success('Signed out successfully.');
    router.push('/');
    setMobileOpen(false);
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Browse Services' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-ivory/90 backdrop-blur-md">
      <div className="container flex h-20 items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
            <Heart className="h-5 w-5 fill-champagne-300 text-champagne-300" />
          </div>
          <div className="leading-none">
            <span className="font-serif text-2xl font-bold tracking-tight text-wine-900">
              Wed<span className="text-champagne-600">Plan</span>
            </span>
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-0.5">
              Curated Celebrations
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative text-sm font-medium transition-colors hover:text-primary',
                  active ? 'text-primary' : 'text-foreground/80'
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute -bottom-1.5 left-0 right-0 h-0.5 rounded-full bg-champagne-500" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2.5 rounded-full border border-border bg-white py-1 pl-1 pr-3 text-sm font-medium shadow-sm transition-all hover:border-wine-200 hover:shadow">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || 'User'}
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 rounded-full object-cover ring-2 ring-champagne-200"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-wine-100 text-xs font-semibold text-wine-800">
                      {getInitials(user.name)}
                    </span>
                  )}
                  <span className="max-w-[130px] truncate text-foreground">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                      {user.role === 'vendor' && user.subscriptionPlan === 'premium' && (
                        <Crown className="h-3.5 w-3.5 text-champagne-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    <span className="inline-flex w-fit items-center rounded-full bg-wine-50 px-2 py-0.5 text-[11px] font-medium capitalize text-wine-800">
                      {user.role} Account
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push(dashboardPath)}>
                  <LayoutDashboard className="h-4 w-4 text-primary" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push(profilePath)}>
                  <Settings className="h-4 w-4 text-primary" />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-600 focus:bg-red-50 focus:text-red-700"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/sign-up">Sign Up</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-border bg-white text-foreground"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-white px-5 py-5 shadow-lg animate-fade-in">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium',
                  pathname === link.href
                    ? 'bg-wine-50 text-wine-800'
                    : 'text-foreground hover:bg-muted'
                )}
              >
                {link.label}
              </Link>
            ))}

            <div className="my-1 h-px bg-border" />

            {user ? (
              <>
                <div className="flex items-center gap-3 px-3 py-2">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full object-cover ring-2 ring-champagne-200"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-wine-100 text-sm font-semibold text-wine-800">
                      {getInitials(user.name)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                  </div>
                </div>
                <Link
                  href={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  <LayoutDashboard className="h-4 w-4 text-primary" /> Dashboard
                </Link>
                <Link
                  href={profilePath}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  <Settings className="h-4 w-4 text-primary" /> Profile Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Button variant="outline" asChild>
                  <Link href="/sign-in" onClick={() => setMobileOpen(false)}>
                    Sign In
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/sign-up" onClick={() => setMobileOpen(false)}>
                    Sign Up
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
