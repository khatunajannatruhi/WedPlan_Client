import Link from 'next/link';
import { HeartHandshake } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <PublicShell>
      <div className="container py-28 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-wine-50 text-primary">
          <HeartHandshake className="h-8 w-8" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-600">
          Error 404
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-foreground">
          Page Not Found
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          The page you are looking for may have moved or no longer exists. Let us guide you back to the celebration.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild><Link href="/">Return Home</Link></Button>
          <Button variant="outline" asChild><Link href="/services">Browse Services</Link></Button>
        </div>
      </div>
    </PublicShell>
  );
}
