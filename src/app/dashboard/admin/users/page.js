'use client';
import { useEffect, useState, useCallback } from 'react';
import { Search, Ban, CheckCircle2, Eye, Crown, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatDate, getErrorMessage, getInitials } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [details, setDetails] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', {
        params: {
          search: search.trim() || undefined,
          role: roleFilter !== 'all' ? roleFilter : undefined,
        },
      });
      setUsers(data?.users || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const toggleBlock = async (user) => {
    setActingId(user.id);
    try {
      const nextBlocked = !user.isBlocked;
      await api.patch(`/admin/users/${user.id}/block`, { isBlocked: nextBlocked });
      toast.success(nextBlocked ? `${user.name} has been blocked.` : `${user.name} has been unblocked.`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed.'));
    } finally {
      setActingId(null);
    }
  };

  const openDetails = async (userId) => {
    try {
      const { data } = await api.get(`/admin/users/${userId}`);
      setDetails(data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not load user details.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Manage Users</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search registered customers and vendors, review details, and control account access.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-10"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-white px-3 text-sm"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customers</option>
          <option value="vendor">Vendors</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading registered users..." />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    No users match your search criteria.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3 min-w-[200px]">
                        {u.image ? (
                          <img
                            src={u.image}
                            alt={u.name}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover ring-1 ring-border"
                          />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-wine-100 text-xs font-bold text-wine-800">
                            {getInitials(u.name)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate">{u.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="wine" className="capitalize">{u.role}</Badge>
                    </TableCell>
                    <TableCell>
                      {u.role === 'vendor' ? (
                        <Badge variant={u.subscriptionPlan === 'premium' ? 'gold' : 'secondary'} className="capitalize">
                          {u.subscriptionPlan === 'premium' && <Crown className="h-3 w-3" />}
                          {u.subscriptionPlan}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.isBlocked ? 'destructive' : 'success'}>
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1.5">
                        <Button variant="ghost" size="icon" onClick={() => openDetails(u.id)} title="View details">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {u.role !== 'admin' && (
                          <Button
                            size="sm"
                            variant={u.isBlocked ? 'outline' : 'ghost'}
                            disabled={actingId === u.id}
                            onClick={() => toggleBlock(u)}
                            className={u.isBlocked ? 'text-emerald-700 border-emerald-200 hover:bg-emerald-50' : 'text-red-600 hover:bg-red-50 hover:text-red-700'}
                          >
                            {actingId === u.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : u.isBlocked ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" /> Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" /> Block
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* User Details Modal */}
      <Dialog open={Boolean(details)} onOpenChange={(open) => !open && setDetails(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Account Details</DialogTitle>
            <DialogDescription>Platform profile and activity metrics.</DialogDescription>
          </DialogHeader>
          {details?.user && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 pb-3 border-b border-border/70">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-wine-100 font-serif font-bold text-wine-800">
                  {getInitials(details.user.name)}
                </div>
                <div>
                  <p className="font-semibold text-base">{details.user.name}</p>
                  <p className="text-xs text-muted-foreground">{details.user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-ivory p-3 border border-border/70">
                  <p className="text-muted-foreground">Role</p>
                  <p className="font-semibold capitalize mt-0.5">{details.user.role}</p>
                </div>
                <div className="rounded-xl bg-ivory p-3 border border-border/70">
                  <p className="text-muted-foreground">Services</p>
                  <p className="font-semibold mt-0.5">{details.metrics?.servicesCount ?? 0}</p>
                </div>
                <div className="rounded-xl bg-ivory p-3 border border-border/70">
                  <p className="text-muted-foreground">Bookings</p>
                  <p className="font-semibold mt-0.5">{details.metrics?.bookingsCount ?? 0}</p>
                </div>
                <div className="rounded-xl bg-ivory p-3 border border-border/70">
                  <p className="text-muted-foreground">Transactions</p>
                  <p className="font-semibold mt-0.5">{details.metrics?.transactionsCount ?? 0}</p>
                </div>
              </div>
              {details.user.businessName && (
                <p><span className="text-muted-foreground">Studio:</span> <strong>{details.user.businessName}</strong></p>
              )}
              {details.user.location && (
                <p><span className="text-muted-foreground">Location:</span> {details.user.location}</p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetails(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
