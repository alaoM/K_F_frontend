import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FaanKs — Fashion & Lifestyle Marketplace",
    short_name: "FaanKs",
    description:
      "Shop verified fashion brands, curated collections, and quality materials on FaanKs with escrow-protected checkout.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#f6c947",
    icons: [
      {
        src: "/favicon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/favicon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
