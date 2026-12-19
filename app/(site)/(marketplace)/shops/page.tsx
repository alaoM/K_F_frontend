import type { Metadata } from 'next';
import ShopsClient from '../ShopsClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Verified Stores & Fashion Brands',
  description:
    'Discover verified fashion brands and independent storefronts on FaanKs. Browse merchant catalogs, compare styles, and shop securely with escrow protection.',
  alternates: { canonical: '/shops' },
  openGraph: {
    title: 'Verified Stores & Fashion Brands | FaanKs',
    description:
      'Explore verified seller storefronts on FaanKs with authentic fashion collections and escrow-protected checkout.',
    url: '/shops',
  },
};

export default function ShopsPage() {
  return <ShopsClient />;
}
