'use client';
import { Suspense, useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { CATEGORY_NAMES } from '@/lib/constants';
import { PublicShell } from '@/components/layout/PublicShell';
import { ServiceCard } from '@/components/services/ServiceCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

function ServicesCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [services, setServices] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [location, setLocation] = useState(searchParams.get('location') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const fetchServices = useCallback(async (params) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/services', { params });
      setServices(data?.services || []);
      setLocations(data?.locations || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load wedding services right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchServices({
        search: search.trim() || undefined,
        category: category !== 'all' ? category : undefined,
        location: location !== 'all' ? location : undefined,
        sort,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [search, category, location, sort, fetchServices]);

  const clearFilters = () => {
    setSearch('');
    setCategory('all');
    setLocation('all');
    setSort('newest');
    router.replace('/services');
  };

  const hasFilters = Boolean(search.trim() || category !== 'all' || location !== 'all' || sort !== 'newest');

  return (
    <div className="container py-12 lg:py-16">
      {/* Header */}
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-600 mb-2">
          Marketplace
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-foreground">
          Browse Wedding Services
        </h1>
        <p className="mt-3 text-muted-foreground">
          Discover approved venues, photographers, florists, caterers, and bridal stylists tailored to your vision.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-soft mb-8">
        <div className="grid gap-4 md:grid-cols-12 items-center">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search service name, venue, vendor, or city..."
              className="pl-10"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Categories</option>
              {CATEGORY_NAMES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              aria-label="Filter by location"
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort services"
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Quick Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 pt-4 border-t border-border/60">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Quick filter:
          </span>
          <button
            onClick={() => setCategory('all')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              category === 'all'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-wine-50 hover:text-wine-900'
            }`}
          >
            All
          </button>
          {CATEGORY_NAMES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-wine-50 hover:text-wine-900'
              }`}
            >
              {cat}
            </button>
          ))}
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      {!loading && !error && (
        <p className="mb-6 text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{services.length}</span> approved wedding{' '}
          {services.length === 1 ? 'service' : 'services'}
        </p>
      )}

      {/* Error State */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center">
          <p className="font-serif text-lg font-semibold text-red-800">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => fetchServices({ sort })}>
            Try Again
          </Button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="rounded-2xl border border-border bg-white overflow-hidden">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex justify-between pt-4">
                  <Skeleton className="h-7 w-20" />
                  <Skeleton className="h-8 w-28" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && services.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-white p-14 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-wine-50 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          <h3 className="font-serif text-2xl font-semibold text-foreground">No matching services found</h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
            Try adjusting your search keywords, selecting another category, or clearing your filters.
          </p>
          <Button className="mt-5" onClick={clearFilters}>
            Reset All Filters
          </Button>
        </div>
      )}

      {/* Service Grid */}
      {!loading && !error && services.length > 0 && (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="container py-20 text-center text-muted-foreground">Loading services...</div>}>
        <ServicesCatalogContent />
      </Suspense>
    </PublicShell>
  );
}
