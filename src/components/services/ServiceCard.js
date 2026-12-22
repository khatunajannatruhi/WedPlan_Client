'use client';
import Link from 'next/link';
import { MapPin, Crown, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FALLBACK_SERVICE_IMAGE } from '@/lib/constants';
import { formatCurrency, getInitials } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

export function ServiceCard({ service }) {
  const { user } = useAuth();
  const imgSrc = service?.images?.[0] || FALLBACK_SERVICE_IMAGE;
  const vendor = service?.vendor || {};
  const detailsHref = user
    ? `/services/${service._id}`
    : `/sign-in?callbackUrl=${encodeURIComponent(`/services/${service._id}`)}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elegant hover:border-wine-200">
      {/* Image */}
      <Link href={detailsHref} className="relative block aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={imgSrc}
          alt={service.serviceName}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_SERVICE_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <Badge
          variant="outline"
          className="absolute left-3 top-3 border-white/40 bg-white/95 text-wine-900 backdrop-blur-sm"
        >
          {service.category}
        </Badge>
        {vendor.subscriptionPlan === 'premium' && (
          <Badge variant="gold" className="absolute right-3 top-3 shadow-sm">
            <Crown className="h-3 w-3" /> Premium
          </Badge>
        )}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
          <MapPin className="h-3 w-3 text-champagne-300" />
          {service.location}
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link href={detailsHref} className="flex-1 min-w-0">
            <h3 className="font-serif text-lg font-semibold leading-snug text-foreground line-clamp-2 transition-colors group-hover:text-primary">
              {service.serviceName}
            </h3>
          </Link>
        </div>

        {/* Vendor */}
        <div className="mt-3 flex items-center gap-2.5">
          {vendor.image ? (
            <img
              src={vendor.image}
              alt={vendor.businessName || vendor.name}
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-full object-cover ring-1 ring-border"
            />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-wine-100 text-[11px] font-semibold text-wine-800">
              {getInitials(vendor.businessName || vendor.name)}
            </span>
          )}
          <span className="truncate text-xs font-medium text-muted-foreground">
            {vendor.businessName || vendor.name || 'WedPlan Vendor'}
          </span>
        </div>

        {/* Price + Action */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5 border-t border-border/60 mt-5">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Starting from</p>
            <p className="font-serif text-xl font-bold text-wine-900">
              {formatCurrency(service.price)}
            </p>
          </div>
          <Button size="sm" asChild>
            <Link href={detailsHref}>
              View Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
