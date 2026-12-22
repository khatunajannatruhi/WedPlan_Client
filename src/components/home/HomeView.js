'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CalendarCheck,
  Star,
  Camera,
  Building2,
  Flower2,
  UtensilsCrossed,
  Palette,
  Gem,
  HeartHandshake,
} from 'lucide-react';
import { api } from '@/lib/api';
import { SERVICE_CATEGORIES } from '@/lib/constants';
import { ServiceCard } from '@/components/services/ServiceCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const CATEGORY_ICONS = {
  'photography-videography': Camera,
  'wedding-venues': Building2,
  'decoration-florist': Flower2,
  'catering-services': UtensilsCrossed,
  'makeup-styling': Palette,
  'wedding-fashion': Gem,
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export function HomeView() {
  const [featured, setFeatured] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [svcRes, catRes] = await Promise.allSettled([
          api.get('/services', { params: { featured: 'true', limit: 6 } }),
          api.get('/categories'),
        ]);
        if (!active) return;
        if (svcRes.status === 'fulfilled') {
          setFeatured(svcRes.value.data?.services || []);
        }
        if (catRes.status === 'fulfilled') {
          const map = {};
          for (const c of catRes.value.data?.categories || []) {
            map[c.name] = c.count || 0;
          }
          setCategoryCounts(map);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="overflow-x-clip">
      {/* 1. Hero Banner */}
      <section className="relative min-h-[82vh] flex items-center justify-center overflow-hidden bg-wine-900">
        <img
          src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=85&w=2000"
          alt="Romantic wedding celebration"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-wine-900/75 via-wine-900/55 to-wine-900/85" />

        <div className="container relative z-10 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="mx-auto max-w-3xl space-y-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/40 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-champagne-200 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
              Your Curated Wedding Marketplace
            </span>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] text-white text-balance">
              Craft a Wedding as{' '}
              <span className="italic font-normal text-champagne-200">Timeless</span> as Your Story
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-ivory/85">
              Discover vetted wedding venues, editorial photographers, bespoke florists, royal caterers, and bridal artisans—then book effortlessly in one refined place.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
              <Button size="lg" variant="gold" asChild className="w-full sm:w-auto px-8 shadow-lg">
                <Link href="/services">
                  Explore Wedding Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="w-full sm:w-auto border-white/40 bg-white/10 text-white hover:bg-white hover:text-wine-900 backdrop-blur-sm"
              >
                <Link href="/sign-up?role=vendor">Showcase Your Studio</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Subtle Trust Ribbon */}
      <section className="border-b border-border bg-white">
        <div className="container py-7 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '100%', label: 'Admin-Reviewed Services' },
            { value: '6', label: 'Curated Wedding Categories' },
            { value: 'Verified', label: 'Stripe Checkout Security' },
            { value: '24/7', label: 'Booking Status Tracking' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-wine-900">{stat.value}</p>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Featured Wedding Services (Dynamic Section 1) */}
      <section className="container py-20 lg:py-24">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-600 mb-2">
              Curated Selection
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
              Featured Wedding Services
            </h2>
            <p className="text-muted-foreground mt-2 max-w-xl">
              Every listing below is verified, approved by our editorial team, and ready for booking requests.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/services">
              View All Services <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>

        {loading ? (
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
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
            <p className="font-serif text-xl font-semibold text-foreground">
              Featured services are coming soon
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Vendors can register and submit wedding packages, and approved listings appear here automatically.
            </p>
          </div>
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={{
              visible: { transition: { staggerChildren: 0.08 } },
            }}
            className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
          >
            {featured.map((service) => (
              <motion.div key={service._id} variants={fadeUp}>
                <ServiceCard service={service} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <div className="container">
        <div className="gold-divider" />
      </div>

      {/* 3. Wedding Service Categories (Dynamic Section 2) */}
      <section className="container py-20 lg:py-24">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-600 mb-2">
            Explore by Specialty
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
            Wedding Service Categories
          </h2>
          <p className="text-muted-foreground mt-2">
            From grand garden estates to couture lehengas, discover specialists tailored to every chapter of your celebration.
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CATEGORIES.map((cat, idx) => {
            const Icon = CATEGORY_ICONS[cat.slug] || Sparkles;
            const count = categoryCounts[cat.name] ?? 0;
            return (
              <motion.div
                key={cat.slug}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link
                  href={`/services?category=${encodeURIComponent(cat.name)}`}
                  className="group relative block aspect-[16/11] overflow-hidden rounded-2xl border border-border bg-wine-900 shadow-soft"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-wine-900/90 via-wine-900/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm border border-white/25">
                        <Icon className="h-4 w-4 text-champagne-200" />
                      </span>
                      <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium backdrop-blur-sm">
                        {count} {count === 1 ? 'listing' : 'listings'}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-bold leading-snug group-hover:text-champagne-200 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-ivory/80 mt-1">{cat.shortDesc}</p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. Why Choose WedPlan? (Required Custom Section) */}
      <section className="bg-wine-50/70 border-y border-wine-100 py-20 lg:py-24">
        <div className="container">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-600 mb-2">
              The WedPlan Promise
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
              Why Choose WedPlan?
            </h2>
            <p className="text-muted-foreground mt-2">
              Thoughtfully engineered for couples seeking peace of mind and wedding artisans growing their signature brand.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Curated & Approved',
                desc: 'Every wedding service passes manual administrator review before appearing to couples.',
              },
              {
                icon: CalendarCheck,
                title: 'Effortless Booking',
                desc: 'Submit event dates, locations, and notes with built-in duplicate date protection.',
              },
              {
                icon: Star,
                title: 'Verified Premium Studios',
                desc: 'Top-tier vendors showcase unlimited portfolios backed by verified Stripe subscriptions.',
              },
              {
                icon: HeartHandshake,
                title: 'Role-Tailored Portals',
                desc: 'Dedicated dashboards give couples, vendors, and admins total clarity from inquiry to celebration.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-2xl border border-border bg-white p-7 shadow-soft transition-all hover:shadow-elegant"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-wine-50 text-primary">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How WedPlan Works (Additional Section) */}
      <section className="container py-20 lg:py-24">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne-600 mb-2">
            Simple & Seamless
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
            How WedPlan Works
          </h2>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3 relative">
          {[
            {
              step: '01',
              title: 'Discover & Shortlist',
              desc: 'Browse approved services by category, location, and budget. Compare curated portfolios and transparent starting prices.',
            },
            {
              step: '02',
              title: 'Request Your Date',
              desc: 'Sign in and send a booking request with your wedding date, venue details, and personal vision directly to the vendor.',
            },
            {
              step: '03',
              title: 'Track & Celebrate',
              desc: 'Vendors accept or respond promptly while you monitor every confirmed booking cleanly inside your dashboard.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.1 }}
              className="relative rounded-2xl border border-border bg-white p-8 shadow-soft"
            >
              <span className="font-serif text-5xl font-bold text-champagne-200 leading-none">
                {item.step}
              </span>
              <h3 className="font-serif text-2xl font-semibold text-foreground mt-4">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-20 rounded-3xl bg-wine-900 px-8 py-14 sm:px-14 text-center text-white relative overflow-hidden shadow-elegant"
        >
          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-300">
              Begin Your Journey
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Ready to Plan the Celebration of a Lifetime?
            </h2>
            <p className="text-sm sm:text-base text-ivory/80">
              Create your free couple account to book vendors, or join as a wedding studio and reach engaged couples today.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Button size="lg" variant="gold" asChild>
                <Link href="/services">Browse Services</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="border-white/40 bg-white/10 text-white hover:bg-white hover:text-wine-900"
              >
                <Link href="/sign-up">Create Free Account</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
