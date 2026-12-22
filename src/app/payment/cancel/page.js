import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function PaymentCancelPage() {
  return (
    <PublicShell>
      <div className="container py-20 flex justify-center">
        <Card className="max-w-lg w-full text-center p-8 sm:p-10 shadow-elegant">
          <CardContent className="p-0 space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
              <XCircle className="h-9 w-9" />
            </div>
            <h1 className="font-serif text-3xl font-bold text-foreground">Checkout Cancelled</h1>
            <p className="text-sm text-muted-foreground">
              No charges were made to your card. Your vendor account remains on the Free plan and you can upgrade anytime from your Subscription page.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button asChild>
                <Link href="/dashboard/vendor/subscription">Return to Plans</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard/vendor">Vendor Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicShell>
  );
}
