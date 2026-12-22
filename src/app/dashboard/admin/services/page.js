'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, Check, X, Trash2, Eye, Pause, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { CATEGORY_NAMES, FALLBACK_SERVICE_IMAGE } from '@/lib/constants';
import { formatCurrency, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/services', {
        params: {
          search: search.trim() || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          category: categoryFilter !== 'all' ? categoryFilter : undefined,
        },
      });
      setServices(data?.services || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load services.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const updateStatus = async (id, status) => {
    setActingId(`${id}-${status}`);
    try {
      await api.patch(`/admin/services/${id}/status`, { status });
      toast.success(`Service marked as ${status}.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update service status.'));
    } finally {
      setActingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/admin/services/${deleting._id}`);
      toast.success('Service deleted permanently.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete service.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Manage Services</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review pending submissions, approve quality listings, reject policy violations, or pause active packages.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search service name or location..."
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="md:col-span-3 h-10 rounded-lg border border-input bg-white px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="md:col-span-4 h-10 rounded-lg border border-input bg-white px-3 text-sm"
        >
          <option value="all">All Categories</option>
          {CATEGORY_NAMES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading marketplace listings..." />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Moderation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    No wedding services match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                services.map((svc) => (
                  <TableRow key={svc._id}>
                    <TableCell>
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <img
                          src={svc.images?.[0] || FALLBACK_SERVICE_IMAGE}
                          alt={svc.serviceName}
                          className="h-12 w-16 rounded-lg object-cover border border-border shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground line-clamp-1">{svc.serviceName}</p>
                          <p className="text-xs text-muted-foreground">{svc.category} &middot; {svc.location}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {svc.vendor?.businessName || svc.vendor?.name}
                    </TableCell>
                    <TableCell className="font-serif font-bold text-wine-900 whitespace-nowrap">
                      {formatCurrency(svc.price)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={svc.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild title="Preview">
                          <Link href={`/services/${svc._id}`}><Eye className="h-4 w-4" /></Link>
                        </Button>
                        {svc.status !== 'approved' && (
                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={Boolean(actingId)}
                            onClick={() => updateStatus(svc._id, 'approved')}
                            title="Approve"
                            className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            {actingId === `${svc._id}-approved` ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                        {svc.status !== 'rejected' && (
                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={Boolean(actingId)}
                            onClick={() => updateStatus(svc._id, 'rejected')}
                            title="Reject"
                            className="text-amber-700 hover:bg-amber-50"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                        {svc.status === 'approved' && (
                          <Button
                            size="icon"
                            variant="ghost"
                            disabled={Boolean(actingId)}
                            onClick={() => updateStatus(svc._id, 'inactive')}
                            title="Deactivate"
                            className="text-muted-foreground hover:bg-muted"
                          >
                            <Pause className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setDeleting(svc)}
                          title="Delete"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Service Permanently?</DialogTitle>
            <DialogDescription>
              Removing <strong>{deleting?.serviceName}</strong> will hide it from the platform and cancel pending booking requests.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
