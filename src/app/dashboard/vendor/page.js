'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  CalendarHeart,
  Crown,
  PlusCircle,
  ArrowRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

export default function VendorOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/vendor/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading vendor overview..." />;

  const stats = data?.stats || {};
  const recentBookings = data?.recentBookings || [];
  const isPremium = stats.subscriptionPlan === 'premium';

  const cards = [
    { label: 'Total Services', value: stats.totalServices ?? 0, icon: Briefcase, tint: 'bg-wine-50 text-wine-800' },
    { label: 'Active Services', value: stats.activeServices ?? 0, icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Pending Bookings', value: stats.pendingBookings ?? 0, icon: Clock, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Accepted Bookings', value: stats.acceptedBookings ?? 0, icon: CalendarHeart, tint: 'bg-sky-50 text-sky-700' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">
            Welcome, {user?.businessName || user?.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor your wedding service listings, customer requests, and studio plan.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/vendor/add-service">
            <PlusCircle className="h-4 w-4" /> Add Service
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tint }) => (
          <Card key={label} className="hover:shadow-elegant transition-shadow">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="font-serif text-3xl font-bold text-foreground mt-1">{value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tint}`}>
                <Icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Plan Card */}
      <Card className={isPremium ? 'border-champagne-300 bg-champagne-50/40' : 'border-wine-200 bg-wine-50/40'}>
        <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${isPremium ? 'bg-champagne-200 text-champagne-700' : 'bg-wine-100 text-wine-800'}`}>
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-foreground">
                Current Plan: {isPremium ? 'Premium Studio' : 'Free Plan'}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {isPremium
                  ? `Unlimited active services unlocked${stats.subscriptionExpiresAt ? ` (valid until ${formatDate(stats.subscriptionExpiresAt)})` : ''}.`
                  : `You are using ${stats.freeSlotsUsed ?? 0} of ${stats.freePlanLimit ?? 3} allowed active/pending listings on the Free plan.`}
              </p>
              {!isPremium && (
                <div className="mt-3 h-2 w-full max-w-xs overflow-hidden rounded-full bg-white border border-wine-100">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${Math.min(100, ((stats.freeSlotsUsed ?? 0) / (stats.freePlanLimit ?? 3)) * 100)}%` }}
                  />
                </div>
              )}
            </div>
          </div>
          <Button variant={isPremium ? 'outline' : 'gold'} asChild>
            <Link href="/dashboard/vendor/subscription">
              {isPremium ? 'Manage Subscription' : 'Upgrade to Premium'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Recent Booking Requests */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Booking Requests</CardTitle>
            <CardDescription>Latest inquiries submitted by engaged couples.</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/vendor/bookings">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No booking requests yet. Approved services will start receiving inquiries here.
            </p>
          ) : (
            <div className="divide-y divide-border/70">
              {recentBookings.map((b) => (
                <div key={b._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {b.service?.serviceName || 'Wedding Service'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Requested by <span className="font-medium text-foreground">{b.customer?.name}</span> &middot; Event: {formatDate(b.eventDate)} &middot; {b.eventLocation}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
