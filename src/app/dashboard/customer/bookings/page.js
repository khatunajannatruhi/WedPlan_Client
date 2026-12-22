'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Eye, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { FALLBACK_SERVICE_IMAGE } from '@/lib/constants';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [cancelBusy, setCancelBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data?.bookings || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load your bookings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const confirmCancel = async () => {
    if (!cancelling) return;
    setCancelBusy(true);
    try {
      await api.patch(`/bookings/${cancelling._id}/cancel`);
      toast.success('Booking request cancelled.');
      setCancelling(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel booking.'));
    } finally {
      setCancelBusy(false);
    }
  };

  if (loading) return <PageLoader label="Loading your bookings..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">My Bookings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review booking details and cancel pending requests if your plans change.
          </p>
        </div>
        <Button asChild>
          <Link href="/services">Book Another Service</Link>
        </Button>
      </div>

      {bookings.length === 0 ? (
        <Card className="p-14 text-center space-y-3">
          <h3 className="font-serif text-2xl font-semibold">No bookings yet</h3>
          <p className="text-sm text-muted-foreground">
            Browse our curated wedding marketplace to request your preferred vendors.
          </p>
          <Button asChild className="mt-2"><Link href="/services">Browse Services</Link></Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b._id} className="overflow-hidden hover:shadow-elegant transition-shadow">
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-5">
                <img
                  src={b.service?.images?.[0] || FALLBACK_SERVICE_IMAGE}
                  alt={b.service?.serviceName || 'Service'}
                  className="h-24 w-full md:w-32 rounded-xl object-cover border border-border shrink-0"
                />

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-lg font-semibold text-foreground truncate">
                      {b.service?.serviceName || 'Wedding Service'}
                    </h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Vendor: <span className="font-medium text-foreground">{b.vendor?.businessName || b.vendor?.name}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-champagne-600" />
                      Event: {formatDate(b.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-champagne-600" />
                      {b.eventLocation}
                    </span>
                    <span>Requested: {formatDate(b.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => setViewing(b)}>
                    <Eye className="h-3.5 w-3.5" /> Details
                  </Button>
                  {b.status === 'pending' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setCancelling(b)}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Details Modal */}
      <Dialog open={Boolean(viewing)} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>Complete record of your wedding service request.</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center py-2 border-b border-border/60">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={viewing.status} />
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Service</span>
                <span className="font-semibold text-right">{viewing.service?.serviceName}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Vendor</span>
                <span className="font-medium">{viewing.vendor?.businessName || viewing.vendor?.name}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Starting Price</span>
                <span className="font-serif font-bold text-wine-900">
                  {formatCurrency(viewing.service?.price)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Event Date</span>
                <span className="font-medium">{formatDate(viewing.eventDate)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Event Location</span>
                <span className="font-medium text-right">{viewing.eventLocation}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Requested On</span>
                <span>{formatDate(viewing.createdAt)}</span>
              </div>
              {viewing.message && (
                <div className="rounded-xl bg-ivory border border-border p-3 mt-2">
                  <p className="text-xs font-semibold text-muted-foreground mb-1">Your Message</p>
                  <p className="text-sm text-foreground">{viewing.message}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewing(null)}>Close</Button>
            {viewing?.service?._id && (
              <Button asChild>
                <Link href={`/services/${viewing.service._id}`}>View Service Page</Link>
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirm Modal */}
      <Dialog open={Boolean(cancelling)} onOpenChange={(open) => !open && setCancelling(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Pending Request?</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your booking request for{' '}
              <strong>{cancelling?.service?.serviceName}</strong> on {formatDate(cancelling?.eventDate)}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelling(null)}>Keep Request</Button>
            <Button variant="destructive" disabled={cancelBusy} onClick={confirmCancel}>
              {cancelBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Cancellation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
