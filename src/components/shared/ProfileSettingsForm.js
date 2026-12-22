'use client';
import { useState, useEffect } from 'react';
import { Save, Loader2, Shield, Crown } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { getErrorMessage, getInitials } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ImageUploader } from '@/components/shared/ImageUploader';

export function ProfileSettingsForm() {
  const { user, updateLocalUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    businessName: '',
    phone: '',
    location: '',
    bio: '',
    image: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        businessName: user.businessName || '',
        phone: user.phone || '',
        location: user.location || '',
        bio: user.bio || '',
        image: user.image || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        bio: form.bio.trim(),
        image: form.image.trim(),
      };
      if (user?.role === 'vendor') {
        payload.businessName = form.businessName.trim();
      }
      const { data } = await api.patch('/users/me', payload);
      if (data?.user) {
        updateLocalUser(data.user);
      }
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Profile Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal details and profile photo. Role and subscription status are verified securely on the server.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/70 pb-6">
          <div className="flex items-center gap-4">
            {form.image ? (
              <img
                src={form.image}
                alt={form.name || 'Profile'}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full object-cover ring-2 ring-champagne-300"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-wine-100 text-xl font-serif font-bold text-wine-800">
                {getInitials(form.name || user?.name)}
              </div>
            )}
            <div>
              <CardTitle className="font-serif text-xl">{user?.name}</CardTitle>
              <CardDescription>{user?.email}</CardDescription>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant="wine" className="capitalize">
                  <Shield className="h-3 w-3" /> {user?.role}
                </Badge>
                {user?.role === 'vendor' && (
                  <Badge variant={user?.subscriptionPlan === 'premium' ? 'gold' : 'secondary'} className="capitalize">
                    {user?.subscriptionPlan === 'premium' && <Crown className="h-3 w-3" />}
                    {user?.subscriptionPlan || 'free'} Plan
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your full name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" value={user?.email || ''} disabled className="bg-muted/60" />
              </div>

              {user?.role === 'vendor' && (
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="businessName">Business / Studio Name</Label>
                  <Input
                    id="businessName"
                    value={form.businessName}
                    onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))}
                    placeholder="e.g., Aurelia Lens Studio"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+880 1XXX-XXXXXX"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">City / Location</Label>
                <Input
                  id="location"
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                  placeholder="e.g., Dhaka, Sylhet"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Short Bio</Label>
              <Textarea
                id="bio"
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Tell couples or vendors a little about yourself..."
              />
            </div>

            <div className="space-y-2">
              <Label>Profile Photo (Upload via ImgBB)</Label>
              <ImageUploader
                value={form.image}
                onChange={(url) => setForm((p) => ({ ...p, image: url }))}
                label="Click to upload a new profile image"
              />
              <Input
                value={form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="Or paste an image URL (https://...)"
                className="text-xs"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" /> Save Changes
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
