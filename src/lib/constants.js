export const SERVICE_CATEGORIES = [
  {
    name: 'Photography & Videography',
    slug: 'photography-videography',
    shortDesc: 'Timeless imagery & cinematic films',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=900',
  },
  {
    name: 'Wedding Venues',
    slug: 'wedding-venues',
    shortDesc: 'Estates, gardens & grand ballrooms',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=900',
  },
  {
    name: 'Decoration & Florist',
    slug: 'decoration-florist',
    shortDesc: 'Floral arches & bespoke tablescapes',
    image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=900',
  },
  {
    name: 'Catering Services',
    slug: 'catering-services',
    shortDesc: 'Curated feasts & artisanal cakes',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=900',
  },
  {
    name: 'Makeup & Styling',
    slug: 'makeup-styling',
    shortDesc: 'Bridal beauty & editorial glam',
    image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&q=80&w=900',
  },
  {
    name: 'Wedding Fashion',
    slug: 'wedding-fashion',
    shortDesc: 'Couture gowns, lehengas & sherwanis',
    image: 'https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&q=80&w=900',
  },
];

export const CATEGORY_NAMES = SERVICE_CATEGORIES.map((c) => c.name);

export const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';

export const FALLBACK_SERVICE_IMAGE =
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1000';

export const STATUS_BADGE_MAP = {
  pending: { label: 'Pending', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'destructive' },
  inactive: { label: 'Inactive', variant: 'secondary' },
  accepted: { label: 'Accepted', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'secondary' },
  paid: { label: 'Paid', variant: 'success' },
  failed: { label: 'Failed', variant: 'destructive' },
  expired: { label: 'Expired', variant: 'secondary' },
};

export const FREE_PLAN_LIMIT = 3;
