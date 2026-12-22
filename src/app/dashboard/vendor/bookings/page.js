'use client';
import { useEffect, useState, useCallback } from 'react';
import { Check, X, Calendar, MapPin, Loader2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatDate, getErrorMessage, getInitials } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function VendorBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/vendor/bookings', {
        params: filter !== 'all' ? { status: filter } : undefined,
      });
      setBookings(data?.bookings || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load booking requests.'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDecision = async (bookingId, status) => {
    setActingId(`${bookingId}-${status}`);
    try {
      await api.patch(`/vendor/bookings/${bookingId}`, { status });
      toast.success(`Booking request ${status}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed.'));
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Booking Requests</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review incoming inquiries. Pending requests can be accepted or rejected once.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'accepted', 'rejected', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === st
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-white border border-border text-muted-foreground hover:bg-wine-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading booking requests..." />
      ) : bookings.length === 0 ? (
        <Card className="p-14 text-center">
          <h3 className="font-serif text-xl font-semibold">No booking requests found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            When couples request your services, their event details will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Card key={b._id} className="hover:shadow-elegant transition-shadow">
              <CardContent className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-start gap-4 min-w-0 flex-1">
                  {b.customer?.image ? (
                    <img
                      src={b.customer.image}
                      alt={b.customer.name}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 rounded-full object-cover ring-2 ring-champagne-200 shrink-0"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-wine-100 text-sm font-bold text-wine-800 shrink-0">
                      {getInitials(b.customer?.name)}
                    </div>
                  )}
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-semibold text-foreground">
                        {b.service?.serviceName || 'Wedding Service'}
                      </h3>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      {b.customer?.name}
                      {b.customer?.email && (
                        <span className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-muted-foreground">
                          <Mail className="h-3 w-3" /> {b.customer.email}
                        </span>
                      )}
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
                      <span>Requested {formatDate(b.createdAt)}</span>
                    </div>
                    {b.message && (
                      <p className="mt-2 rounded-lg bg-ivory border border-border/70 px-3.5 py-2 text-xs text-muted-foreground italic">
                        &ldquo;{b.message}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                {b.status === 'pending' && (
                  <div className="flex items-center gap-2.5 shrink-0">
                    <Button
                      size="sm"
                      disabled={Boolean(actingId)}
                      onClick={() => handleDecision(b._id, 'accepted')}
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      {actingId === `${b._id}-accepted` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Check className="h-4 w-4" /> Accept
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={Boolean(actingId)}
                      onClick={() => handleDecision(b._id, 'rejected')}
                      className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      {actingId === `${b._id}-rejected` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <X className="h-4 w-4" /> Reject
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
