'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PlusCircle, Crown, Loader2, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { CATEGORY_NAMES, FREE_PLAN_LIMIT } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function AddServicePage() {
  const router = useRouter();
  const [overview, setOverview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [form, setForm] = useState({
    serviceName: '',
    category: CATEGORY_NAMES[0],
    price: '',
    location: '',
    description: '',
    images: [],
  });

  useEffect(() => {
    api
      .get('/vendor/overview')
      .then((res) => setOverview(res.data?.stats || null))
      .catch(() => {});
  }, []);

  const isLimitReached =
    overview && overview.subscriptionPlan !== 'premium' && !overview.canAddMore;

  const addImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      toast.error('Please enter a valid HTTP(S) image URL.');
      return;
    }
    if (form.images.length >= 6) {
      toast.error('Maximum 6 images per service.');
      return;
    }
    setForm((p) => ({ ...p, images: [...p.images, trimmed] }));
    setImageUrlInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.images.length === 0) {
      toast.error('Please upload at least one service image.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/services', {
        serviceName: form.serviceName.trim(),
        category: form.category,
        price: Number(form.price),
        location: form.location.trim(),
        description: form.description.trim(),
        images: form.images,
      });
      toast.success('Service submitted! It is now pending admin approval.');
      router.push('/dashboard/vendor/services');
    } catch (err) {
      if (err?.response?.data?.code === 'UPGRADE_REQUIRED') {
        toast.error(err.response.data.message);
      } else {
        toast.error(getErrorMessage(err, 'Failed to submit service.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Add New Service</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Submit a wedding package for review. Listings go live once approved by an administrator.
        </p>
      </div>

      {/* Free Plan Limit Banner */}
      {isLimitReached && (
        <Card className="border-champagne-300 bg-champagne-50/70">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Crown className="h-6 w-6 text-champagne-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Free Plan Limit Reached ({FREE_PLAN_LIMIT}/{FREE_PLAN_LIMIT})
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Upgrade to WedPlan Premium to publish unlimited active wedding services and earn the Premium Vendor Badge.
                </p>
              </div>
            </div>
            <Button variant="gold" asChild className="shrink-0">
              <Link href="/dashboard/vendor/subscription">
                Upgrade Now <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-champagne-600" />
            Service Information
          </CardTitle>
          <CardDescription>
            Default status is <span className="font-semibold text-amber-700">Pending</span> until reviewed by an admin.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="serviceName">Service Name</Label>
                <Input
                  id="serviceName"
                  required
                  value={form.serviceName}
                  onChange={(e) => setForm((p) => ({ ...p, serviceName: e.target.value }))}
                  placeholder="e.g., Signature Editorial Wedding Photography"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Service Category</Label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {CATEGORY_NAMES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Starting Price (USD)</Label>
                <Input
                  id="price"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="e.g., 1800"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="location">Location / Service Area</Label>
                <Input
                  id="location"
                  required
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                  placeholder="e.g., Dhaka, Sylhet, Chattogram"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Detailed Description</Label>
                <Textarea
                  id="description"
                  required
                  minLength={20}
                  rows={5}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe deliverables, duration, team size, customization options, and what makes your package unforgettable..."
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Service Images (Upload via ImgBB)</Label>
              <ImageUploader
                multiple
                maxFiles={6}
                values={form.images}
                onChangeMultiple={(imgs) => setForm((p) => ({ ...p, images: imgs }))}
                label="Click to upload service photos"
              />
              <div className="flex gap-2">
                <Input
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste an image URL (https://...)"
                  className="text-xs"
                />
                <Button type="button" variant="outline" size="sm" onClick={addImageUrl}>
                  Add URL
                </Button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" asChild>
                <Link href="/dashboard/vendor/services">Cancel</Link>
              </Button>
              <Button type="submit" disabled={submitting || isLimitReached}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" /> Submit Service
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
