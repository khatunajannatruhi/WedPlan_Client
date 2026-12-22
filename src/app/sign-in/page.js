'use client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, Heart, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { PublicShell } from '@/components/layout/PublicShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getErrorMessage, getRoleDashboardPath } from '@/lib/utils';

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function SignInForm() {
  const { user, signInWithEmail, signInWithGoogle } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl');
  const urlError = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (urlError) {
      toast.error(
        urlError === 'account_not_linked'
          ? 'This email is already registered. Please sign in with your password.'
          : `Sign-in failed: ${urlError}`
      );
    }
  }, [urlError]);

  useEffect(() => {
    if (user && !user.isBlocked) {
      router.replace(callbackUrl || getRoleDashboardPath(user.role));
    }
  }, [user, callbackUrl, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const signedInUser = await signInWithEmail(email.trim(), password);
      if (signedInUser?.isBlocked) {
        toast.error('Your account has been suspended by an administrator.');
        return;
      }
      toast.success(`Welcome back, ${signedInUser?.name || 'guest'}!`);
      router.replace(callbackUrl || getRoleDashboardPath(signedInUser?.role));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle(callbackUrl || '/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Google sign-in failed.'));
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] grid lg:grid-cols-2">
      {/* Editorial Image Panel */}
      <div className="hidden lg:relative lg:flex items-end bg-wine-900 p-14 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=85&w=1400"
          alt="Wedding couple portrait"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-wine-900/95 via-wine-900/40 to-transparent" />
        <div className="relative z-10 max-w-md space-y-4 text-white">
          <p className="text-xs uppercase tracking-[0.22em] text-champagne-300 font-semibold">
            Welcome Back to WedPlan
          </p>
          <h2 className="font-serif text-4xl font-bold leading-tight">
            Every beautiful wedding begins with calm, effortless planning.
          </h2>
          <p className="text-sm text-ivory/80 leading-relaxed">
            Access your bookings, manage your wedding studio, or review marketplace listings from one cohesive dashboard.
          </p>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-md space-y-7">
          <div className="text-center lg:text-left">
            <div className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground mb-4">
              <Heart className="h-5 w-5 fill-champagne-300 text-champagne-300" />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">Sign In</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter your credentials to continue to your WedPlan portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <div className="relative flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={handleGoogle}
            disabled={googleLoading}
          >
            {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
            Continue with Google
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            New to WedPlan?{' '}
            <Link href="/sign-up" className="font-semibold text-primary hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="py-24 text-center text-muted-foreground">Loading...</div>}>
        <SignInForm />
      </Suspense>
    </PublicShell>
  );
}
