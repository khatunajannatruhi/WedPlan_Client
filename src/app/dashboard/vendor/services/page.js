'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  PlusCircle,
  Pencil,
  Trash2,
  Power,
  Eye,
  Loader2,
  MapPin,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { CATEGORY_NAMES, FALLBACK_SERVICE_IMAGE } from '@/lib/constants';
import { formatCurrency, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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

export default function VendorServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/vendor/services');
      setServices(data?.services || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load services.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (svc) => {
    const nextStatus = svc.status === 'approved' ? 'inactive' : 'approved';
    setTogglingId(svc._id);
    try {
      await api.patch(`/services/${svc._id}`, { status: nextStatus });
      toast.success(
        nextStatus === 'inactive'
          ? 'Service paused and hidden from customers.'
          : 'Service reactivated!'
      );
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not change availability.'));
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/services/${editing._id}`, {
        serviceName: editing.serviceName.trim(),
        category: editing.category,
        price: Number(editing.price),
        location: editing.location.trim(),
        description: editing.description.trim(),
        images: editing.images,
      });
      toast.success('Service updated successfully.');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Update failed.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/services/${deleting._id}`);
      toast.success('Service deleted.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete service.'));
    }
  };

  if (loading) return <PageLoader label="Loading your services..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">My Services</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage pricing, photos, availability, and admin approval status.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/vendor/add-service">
            <PlusCircle className="h-4 w-4" /> Add Service
          </Link>
        </Button>
      </div>

      {services.length === 0 ? (
        <Card className="p-14 text-center space-y-3">
          <h3 className="font-serif text-2xl font-semibold">No services submitted yet</h3>
          <p className="text-sm text-muted-foreground">
            Publish your first wedding package so engaged couples can discover and book your studio.
          </p>
          <Button asChild className="mt-2">
            <Link href="/dashboard/vendor/add-service">Add Your First Service</Link>
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((svc) => (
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
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 text-champagne-600" /> {svc.location}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">{svc.category}</TableCell>
                  <TableCell className="font-serif font-bold text-wine-900 whitespace-nowrap">
                    {formatCurrency(svc.price)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={svc.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button variant="ghost" size="icon" asChild title="Preview">
                        <Link href={`/services/${svc._id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      {(svc.status === 'approved' || svc.status === 'inactive') && (
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={togglingId === svc._id}
                          onClick={() => handleToggle(svc)}
                          title={svc.status === 'approved' ? 'Pause availability' : 'Reactivate'}
                        >
                          {togglingId === svc._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Power className={`h-4 w-4 ${svc.status === 'approved' ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                          )}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditing({ ...svc, images: [...(svc.images || [])] })}
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => setDeleting(svc)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Wedding Service</DialogTitle>
            <DialogDescription>Update package details and save changes.</DialogDescription>
          </DialogHeader>
          {editing && (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Service Name</Label>
                <Input
                  required
                  value={editing.serviceName}
                  onChange={(e) => setEditing((p) => ({ ...p, serviceName: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}
                    className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
                  >
                    {CATEGORY_NAMES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label>Price (USD)</Label>
                  <Input
                    type="number"
                    min="1"
                    required
                    value={editing.price}
                    onChange={(e) => setEditing((p) => ({ ...p, price: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Location</Label>
                <Input
                  required
                  value={editing.location}
                  onChange={(e) => setEditing((p) => ({ ...p, location: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea
                  required
                  rows={4}
                  value={editing.description}
                  onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Images</Label>
                <ImageUploader
                  multiple
                  values={editing.images}
                  onChangeMultiple={(imgs) => setEditing((p) => ({ ...p, images: imgs }))}
                  label="Add more images"
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Changes'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Service?</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently remove <strong>{deleting?.serviceName}</strong>? Pending bookings for this service will be cancelled.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete Service</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
