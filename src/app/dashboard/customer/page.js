'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarHeart, Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

export default function CustomerOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/customer/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading your wedding dashboard..." />;

  const stats = data?.stats || {};
  const recent = data?.recentBookings || [];

  const cards = [
    { label: 'Total Requests', value: stats.totalBookings ?? 0, icon: CalendarHeart, tint: 'bg-wine-50 text-wine-800' },
    { label: 'Pending Bookings', value: stats.pendingBookings ?? 0, icon: Clock, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Accepted Bookings', value: stats.acceptedBookings ?? 0, icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Rejected Bookings', value: stats.rejectedBookings ?? 0, icon: XCircle, tint: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">
            Hello, {user?.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Keep track of every vendor inquiry and confirmed celebration detail.
          </p>
        </div>
        <Button asChild>
          <Link href="/services">
            Browse Services <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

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

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Booking Requests</CardTitle>
            <CardDescription>Your latest wedding service inquiries.</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/customer/bookings">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-muted-foreground">You have not requested any wedding services yet.</p>
              <Button size="sm" asChild><Link href="/services">Explore Marketplace</Link></Button>
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {recent.map((b) => (
                <div key={b._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-foreground">
                      {b.service?.serviceName || 'Wedding Service'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Vendor: {b.vendor?.businessName || b.vendor?.name} &middot; Event: {formatDate(b.eventDate)} &middot; {b.eventLocation}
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
