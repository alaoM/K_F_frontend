import type { Metadata } from "next";
import HomepageClient from "./HomepageClient";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fkstores.com";

export const metadata: Metadata = {
  title: "Shop Fashion Online — Clothing, Fabrics & Accessories",
  description:
    "Shop curated fashion on FaanKs. Browse verified African and global brands offering clothing, shoes, bags, and accessories with escrow-protected checkout and fast delivery.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "FaanKs — Fashion & Lifestyle Marketplace",
    description:
      "Shop verified fashion brands on FaanKs with escrow-protected checkout and free nationwide delivery on orders over ₦50,000.",
    url: SITE_URL,
    images: [
      {
        url: "/logo.png",
        width: 1000,
        height: 353,
        alt: "FaanKs Fashion Marketplace",
      },
    ],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "FaanKs",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  sameAs: [],
  description:
    "FaanKs is a premier multi-vendor fashion marketplace connecting shoppers with verified storefronts.",
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "FaanKs",
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/collections?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

async function getCategories() {
  try {
    const baseUrl = process.env.BASE_URL || process.env.NEXT_PUBLIC_API_URL || "https://api.faanks.com";
    const res = await fetch(`${baseUrl}/categories`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();

    const raw = Array.isArray(data) ? data : data?.data || [];
    return raw.filter(
      (c: any) => c.slug !== "uncategorized" && c.name?.toLowerCase() !== "uncategorized"
    );
  } catch (err) {
    console.error("Failed to prefetch categories server-side:", err);
    return [];
  }
}

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <HomepageClient initialCategories={categories} />
    </>
  );
}

