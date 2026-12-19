import type { Metadata } from 'next';
import BlogListClient from './BlogListClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Fashion Blog & Style Guides',
  description:
    'Read the FaanKs fashion blog for seasonal style guides, African fabric spotlights, designer stories, and sustainable wardrobe tips.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Fashion Blog & Style Guides | FaanKs',
    description:
      'Seasonal lookbooks, fabric guides, and fashion editorial insights from FaanKs.',
    url: '/blog',
    type: 'website',
  },
};

export default function BlogListPage() {
  return <BlogListClient />;
}
