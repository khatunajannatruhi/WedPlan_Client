'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/shared/PageLoader';
import { getRoleDashboardPath } from '@/lib/utils';

export default function DashboardRedirectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/sign-in?callbackUrl=/dashboard');
      return;
    }
    router.replace(getRoleDashboardPath(user.role));
  }, [user, loading, router]);

  return <PageLoader fullScreen label="Directing you to your dashboard..." />;
}
