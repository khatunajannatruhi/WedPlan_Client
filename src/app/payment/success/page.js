'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Clock, Loader2, Crown, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { PublicShell } from '@/components/layout/PublicShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [status, setStatus] = useState('checking'); // checking | paid | pending | error
  const [tx, setTx] = useState(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(`/payment/success?session_id=${sessionId || ''}`)}`);
    }
  }, [authLoading, user, sessionId, router]);

  useEffect(() => {
    if (!user || !sessionId || status === 'paid' || status === 'error') return;

    let timer;
    async function poll() {
      try {
        const { data } = await api.get(`/payments/session/${sessionId}`);
        setTx(data?.transaction || null);
        if (data?.transaction?.status === 'paid' || data?.subscriptionPlan === 'premium') {
          setStatus('paid');
          await refreshUser();
          return;
        }
        setStatus('pending');
        if (attempts < 6) {
          timer = setTimeout(() => setAttempts((a) => a + 1), 2500);
        }
      } catch {
        setStatus('error');
      }
    }
    poll();
    return () => clearTimeout(timer);
  }, [user, sessionId, attempts, status, refreshUser]);

  return (
    <div className="container py-20 flex justify-center">
      <Card className="max-w-lg w-full text-center p-8 sm:p-10 shadow-elegant">
        <CardContent className="p-0 space-y-5">
          {status === 'checking' && (
            <>
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
              <h1 className="font-serif text-3xl font-bold">Verifying Payment</h1>
              <p className="text-sm text-muted-foreground">
                We are waiting for verified confirmation from Stripe webhooks before activating your Premium plan.
              </p>
            </>
          )}

          {status === 'paid' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-champagne-100 px-3 py-1 text-xs font-semibold text-champagne-700">
                <Crown className="h-3.5 w-3.5" /> Premium Activated
              </div>
              <h1 className="font-serif text-3xl font-bold text-foreground">
                Welcome to WedPlan Premium!
              </h1>
              <p className="text-sm text-muted-foreground">
                Your payment has been verified by Stripe. You can now publish unlimited wedding services and showcase your Premium badge.
              </p>
              {tx && (
                <div className="rounded-xl bg-ivory border border-border p-4 text-left text-sm space-y-1.5">
                  <div className="flex justify-between"><span className="text-muted-foreground">Plan</span><span className="font-semibold capitalize">{tx.plan}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-semibold">{formatCurrency(tx.amount, tx.currency || 'USD')}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="font-medium">{formatDate(tx.updatedAt || tx.createdAt)}</span></div>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <Button asChild><Link href="/dashboard/vendor/add-service">Add New Service</Link></Button>
                <Button variant="outline" asChild><Link href="/dashboard/vendor/subscription">View Subscription</Link></Button>
              </div>
            </>
          )}

          {status === 'pending' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Clock className="h-9 w-9" />
              </div>
              <h1 className="font-serif text-3xl font-bold">Confirmation Pending</h1>
              <p className="text-sm text-muted-foreground">
                Stripe is still confirming your webhook event. For your security, Premium access is activated only after verified webhook confirmation. Check your Subscription page shortly.
              </p>
              <Button variant="outline" asChild>
                <Link href="/dashboard/vendor/subscription">Go to Subscription Page</Link>
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertCircle className="h-9 w-9" />
              </div>
              <h1 className="font-serif text-3xl font-bold">Session Not Found</h1>
              <p className="text-sm text-muted-foreground">
                We could not locate this checkout session. If you completed payment, verify your billing status inside your Vendor Dashboard.
              </p>
              <Button asChild><Link href="/dashboard/vendor/subscription">Open Billing Dashboard</Link></Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="py-24 text-center text-muted-foreground">Checking payment status...</div>}>
        <PaymentSuccessContent />
      </Suspense>
    </PublicShell>
  );
}
