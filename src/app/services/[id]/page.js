'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  Crown,
  ArrowLeft,
  CalendarHeart,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { FALLBACK_SERVICE_IMAGE } from '@/lib/constants';
import { formatCurrency, getErrorMessage, getInitials } from '@/lib/utils';

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImg, setActiveImg] = useState(0);

  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Redirect unauthenticated users to Sign In (task requirement)
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/sign-in?callbackUrl=${encodeURIComponent(`/services/${id}`)}`);
    }
  }, [authLoading, user, id, router]);

  useEffect(() => {
    if (!user || !id) return;
    let active = true;
    async function loadService() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/services/${id}`);
        if (!active) return;
        setService(data?.service || null);
        setEventLocation(data?.service?.location || '');
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Unable to load this wedding service.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadService();
    return () => {
      active = false;
    };
  }, [user, id]);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/bookings', {
        serviceId: service._id,
        eventDate,
        eventLocation: eventLocation.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      toast.success('Booking request submitted! Track it in your dashboard.');
      setMessage('');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit booking request.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <PublicShell>
        <PageLoader fullScreen label="Checking your session..." />
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div className="container py-10 lg:py-14">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Browse Services
        </Link>

        {loading && <PageLoader label="Loading service details..." />}

        {!loading && error && (
          <Card className="max-w-xl mx-auto text-center p-10">
            <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
            <h1 className="font-serif text-2xl font-bold text-foreground">Service Unavailable</h1>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <Button className="mt-6" asChild>
              <Link href="/services">Explore Available Services</Link>
            </Button>
          </Card>
        )}

        {!loading && !error && service && (
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Left: Gallery + Details */}
            <div className="lg:col-span-7 space-y-7">
              <div className="space-y-3">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-muted shadow-soft">
                  <img
                    src={service.images?.[activeImg] || FALLBACK_SERVICE_IMAGE}
                    alt={service.serviceName}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_SERVICE_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
                {service.images?.length > 1 && (
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                    {service.images.map((img, idx) => (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        onClick={() => setActiveImg(idx)}
                        className={`aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                          activeImg === idx
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img}
                          alt={`Thumbnail ${idx + 1}`}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_SERVICE_IMAGE;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="wine">{service.category}</Badge>
                  <StatusBadge status={service.status} />
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground ml-1">
                    <MapPin className="h-3.5 w-3.5 text-champagne-600" />
                    {service.location}
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground leading-tight">
                  {service.serviceName}
                </h1>

                <p className="font-serif text-3xl font-bold text-wine-900">
                  {formatCurrency(service.price)}
                  <span className="text-sm font-sans font-normal text-muted-foreground ml-2">
                    starting package
                  </span>
                </p>

                <div className="border-t border-border pt-5">
                  <h2 className="font-serif text-xl font-semibold text-foreground mb-2">
                    About This Service
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-muted-foreground whitespace-pre-line">
                    {service.description}
                  </p>
                </div>
              </div>

              {/* Vendor Profile Card */}
              <Card className="bg-ivory/70">
                <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                  {service.vendor?.image ? (
                    <img
                      src={service.vendor.image}
                      alt={service.vendor.businessName || service.vendor.name}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-full object-cover ring-2 ring-champagne-300"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-wine-100 text-lg font-serif font-bold text-wine-800 shrink-0">
                      {getInitials(service.vendor?.businessName || service.vendor?.name)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-semibold text-foreground">
                        {service.vendor?.businessName || service.vendor?.name}
                      </h3>
                      {service.vendor?.subscriptionPlan === 'premium' && (
                        <Badge variant="gold">
                          <Crown className="h-3 w-3" /> Premium Vendor
                        </Badge>
                      )}
                    </div>
                    {service.vendor?.bio && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                        {service.vendor.bio}
                      </p>
                    )}
                    {service.vendor?.location && (
                      <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-champagne-600" />
                        Based in {service.vendor.location}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Booking Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <Card className="shadow-elegant border-wine-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarHeart className="h-5 w-5 text-primary" />
                    Request a Booking
                  </CardTitle>
                  <CardDescription>
                    Send your event date and details directly to{' '}
                    <span className="font-medium text-foreground">
                      {service.vendor?.businessName || 'this vendor'}
                    </span>
                    .
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {service.status !== 'approved' ? (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800 flex items-start gap-2.5">
                      <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                      <p>Only approved and active services are available for customer booking requests.</p>
                    </div>
                  ) : user.role === 'vendor' ? (
                    <div className="rounded-xl bg-wine-50 border border-wine-200 p-4 text-sm text-wine-900 space-y-2">
                      <p className="font-semibold">
                        {service.vendorId === user.id ? 'This is your listing' : 'Vendor Account Notice'}
                      </p>
                      <p className="text-xs leading-relaxed text-wine-800/80">
                        {service.vendorId === user.id
                          ? 'Vendors cannot book their own services. Manage this package from your Vendor Dashboard.'
                          : 'Only customer accounts can submit wedding booking requests. Sign in with a customer account to book.'}
                      </p>
                      <Button size="sm" variant="outline" asChild className="mt-2">
                        <Link href="/dashboard/vendor/services">Go to Vendor Dashboard</Link>
                      </Button>
                    </div>
                  ) : user.role === 'admin' ? (
                    <div className="rounded-xl bg-muted border border-border p-4 text-sm text-muted-foreground space-y-2">
                      <p className="font-semibold text-foreground">Administrator Preview</p>
                      <p className="text-xs">
                        Admins cannot submit customer booking requests. Use Manage Services to moderate this listing.
                      </p>
                      <Button size="sm" variant="outline" asChild>
                        <Link href="/dashboard/admin/services">Manage Services</Link>
                      </Button>
                    </div>
                  ) : submitted ? (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
                      <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                      <h3 className="font-serif text-xl font-bold text-emerald-900">
                        Booking Request Sent!
                      </h3>
                      <p className="text-xs text-emerald-800">
                        Your inquiry for <span className="font-semibold">{eventDate}</span> is pending vendor review.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                        <Button size="sm" asChild>
                          <Link href="/dashboard/customer/bookings">View My Bookings</Link>
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setSubmitted(false)}>
                          Request Another Date
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleBooking} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="eventDate">Event Date</Label>
                        <Input
                          id="eventDate"
                          type="date"
                          required
                          min={todayStr}
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="eventLocation">Event Location / Venue</Label>
                        <Input
                          id="eventLocation"
                          required
                          value={eventLocation}
                          onChange={(e) => setEventLocation(e.target.value)}
                          placeholder="e.g., Gulshan Club, Dhaka"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="message">Additional Message (Optional)</Label>
                        <Textarea
                          id="message"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share guest count, wedding theme, preferred schedule, or special requests..."
                        />
                      </div>

                      <div className="rounded-xl bg-ivory p-3.5 border border-border/70 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Estimated Starting Price</span>
                        <span className="font-serif text-lg font-bold text-wine-900">
                          {formatCurrency(service.price)}
                        </span>
                      </div>

                      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Submitting Request...
                          </>
                        ) : (
                          'Submit Booking Request'
                        )}
                      </Button>
                      <p className="text-[11px] text-center text-muted-foreground">
                        No upfront payment is charged now. The vendor will confirm availability first.
                      </p>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
