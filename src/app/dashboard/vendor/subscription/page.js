'use client';
import { useEffect, useState } from 'react';
import { Check, Crown, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function VendorSubscriptionPage() {
  const { user, refreshUser } = useAuth();
  const [billing, setBilling] = useState('monthly');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    Promise.all([
      refreshUser(),
      api.get('/payments/my-transactions').then((r) => setTransactions(r.data?.transactions || [])),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshUser]);

  const isPremium = user?.subscriptionPlan === 'premium';

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const { data } = await api.post('/payments/create-checkout-session', { plan: billing });
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('Stripe did not return a checkout URL.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to start Stripe Checkout.'));
      setUpgrading(false);
    }
  };

  if (loading) return <PageLoader label="Loading subscription details..." />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Subscription Plans</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Upgrade to unlock unlimited wedding services and stand out with the Premium Vendor Badge.
          </p>
        </div>

        {/* Billing Switcher */}
        <div className="inline-flex rounded-xl border border-border bg-white p-1 w-fit">
          {[
            { id: 'monthly', label: 'Monthly' },
            { id: 'yearly', label: 'Yearly (Save 28%)' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setBilling(opt.id)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                billing === opt.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid gap-6 md:grid-cols-2 max-w-4xl">
        {/* Free Plan */}
        <Card className={!isPremium ? 'border-wine-300 ring-1 ring-wine-200' : ''}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Free Plan</CardTitle>
              {!isPremium && <Badge variant="wine">Current Plan</Badge>}
            </div>
            <CardDescription>Ideal for new wedding studios getting started.</CardDescription>
            <p className="pt-3 font-serif text-4xl font-bold text-foreground">
              $0 <span className="text-sm font-sans font-normal text-muted-foreground">/ forever</span>
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2.5 text-sm text-foreground/85">
              {[
                'Maximum 3 active services',
                'Basic Vendor Dashboard',
                'Booking request management',
                'ImgBB photo hosting',
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" /> {feat}
                </li>
              ))}
            </ul>
            <Button variant="outline" className="w-full" disabled>
              {!isPremium ? 'Active Plan' : 'Included'}
            </Button>
          </CardContent>
        </Card>

        {/* Premium Plan */}
        <Card className="border-champagne-400 bg-gradient-to-b from-champagne-50/60 to-white shadow-elegant relative">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-champagne-600" />
                Premium Plan
              </CardTitle>
              <Badge variant={isPremium ? 'gold' : 'secondary'}>
                {isPremium ? 'Active' : 'Most Popular'}
              </Badge>
            </div>
            <CardDescription>Built for established studios scaling their bookings.</CardDescription>
            <p className="pt-3 font-serif text-4xl font-bold text-wine-900">
              {billing === 'monthly' ? '$29' : '$249'}
              <span className="text-sm font-sans font-normal text-muted-foreground">
                {' '}/ {billing === 'monthly' ? 'month' : 'year'}
              </span>
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2.5 text-sm text-foreground/85">
              {[
                'Unlimited active wedding services',
                'Premium Vendor Badge on all cards',
                'Priority visibility in marketplace',
                'All Free Plan features included',
                'Verified Stripe Checkout billing',
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-champagne-600 shrink-0" /> {feat}
                </li>
              ))}
            </ul>
            {isPremium ? (
              <Button variant="outline" className="w-full" disabled>
                Active until {user?.subscriptionExpiresAt ? formatDate(user.subscriptionExpiresAt) : 'Renewed'}
              </Button>
            ) : (
              <Button variant="gold" size="lg" className="w-full" disabled={upgrading} onClick={handleUpgrade}>
                {upgrading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <Crown className="h-4 w-4" /> Upgrade to Premium
                  </>
                )}
              </Button>
            )}
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Activated automatically only after verified Stripe webhook confirmation.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Billing History</CardTitle>
          <CardDescription>Read-only record of your Stripe subscription sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No transactions recorded yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx._id}>
                    <TableCell className="capitalize font-medium">{tx.plan}</TableCell>
                    <TableCell className="font-serif font-bold">{formatCurrency(tx.amount, tx.currency || 'USD')}</TableCell>
                    <TableCell><StatusBadge status={tx.status} /></TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(tx.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
