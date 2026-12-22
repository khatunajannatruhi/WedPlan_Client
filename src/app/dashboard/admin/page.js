'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Store,
  UserCheck,
  Briefcase,
  Clock,
  Receipt,
  DollarSign,
  ArrowRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading platform analytics..." />;

  const stats = data?.stats || {};
  const pendingQueue = data?.recentPendingServices || [];

  const cards = [
    { label: 'Total Users', value: stats.totalUsers ?? 0, icon: Users, tint: 'bg-wine-50 text-wine-800' },
    { label: 'Total Vendors', value: stats.totalVendors ?? 0, icon: Store, tint: 'bg-champagne-100 text-champagne-700' },
    { label: 'Total Customers', value: stats.totalCustomers ?? 0, icon: UserCheck, tint: 'bg-sky-50 text-sky-700' },
    { label: 'Total Services', value: stats.totalServices ?? 0, icon: Briefcase, tint: 'bg-indigo-50 text-indigo-700' },
    { label: 'Pending Services', value: stats.pendingServices ?? 0, icon: Clock, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Total Transactions', value: stats.totalTransactions ?? 0, icon: Receipt, tint: 'bg-emerald-50 text-emerald-700' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Admin Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor platform health, moderate pending vendor listings, and audit transactions.
          </p>
        </div>
        <div className="rounded-xl bg-white border border-border px-4 py-2.5 flex items-center gap-2.5 shadow-soft">
          <DollarSign className="h-5 w-5 text-emerald-600" />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Verified Revenue</p>
            <p className="font-serif text-lg font-bold text-foreground">{formatCurrency(stats.totalRevenue ?? 0)}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

      {/* Pending Services Queue */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Pending Services Queue</CardTitle>
            <CardDescription>Newly submitted listings awaiting administrator approval.</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/admin/services">
              Review All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {pendingQueue.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              All clear! There are no pending wedding services to review right now.
            </p>
          ) : (
            <div className="divide-y divide-border/70">
              {pendingQueue.map((svc) => (
                <div key={svc._id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-foreground">{svc.serviceName}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {svc.category} &middot; {svc.vendor?.businessName || svc.vendor?.name} &middot; {formatCurrency(svc.price)}
                    </p>
                  </div>
                  <StatusBadge status={svc.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
