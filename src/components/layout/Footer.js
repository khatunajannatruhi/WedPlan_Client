import Link from 'next/link';
import { Heart, Mail, MapPin, Phone, Instagram, Facebook, Globe } from 'lucide-react';
import { SERVICE_CATEGORIES } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="border-t border-border bg-wine-900 text-ivory">
      <div className="container py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-champagne-400/40">
                <Heart className="h-5 w-5 fill-champagne-300 text-champagne-300" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-white">
                Wed<span className="text-champagne-300">Plan</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-ivory/75">
              An editorial wedding planning marketplace connecting couples with vetted photographers, venues, florists, caterers, and bridal artisans.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
                { icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
                { icon: Globe, label: 'Website', href: '/' },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noreferrer' : undefined}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-ivory/80 transition-colors hover:border-champagne-300 hover:bg-white/10 hover:text-champagne-200"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link href="/" className="hover:text-champagne-200 transition-colors">Home</Link></li>
              <li><Link href="/services" className="hover:text-champagne-200 transition-colors">Browse Services</Link></li>
              <li><Link href="/sign-up" className="hover:text-champagne-200 transition-colors">Join as a Vendor</Link></li>
              <li><Link href="/sign-in" className="hover:text-champagne-200 transition-colors">Sign In</Link></li>
              <li><Link href="/dashboard" className="hover:text-champagne-200 transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              {SERVICE_CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/services?category=${encodeURIComponent(cat.name)}`}
                    className="hover:text-champagne-200 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-ivory/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-champagne-300 mt-0.5 shrink-0" />
                <span>House 42, Road 11, Banani, Dhaka 1213</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-champagne-300 shrink-0" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-champagne-300 shrink-0" />
                <span>concierge@wedplan.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory/60">
          <p>&copy; 2026 WedPlan — Wedding Planning Platform. All rights reserved.</p>
          <p>Crafted with timeless elegance for unforgettable celebrations.</p>
        </div>
      </div>
    </footer>
  );
}
