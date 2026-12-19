import type { Metadata } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "react-toastify";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fkstores.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FaanKs — Fashion & Lifestyle Marketplace",
    template: "%s | FaanKs",
  },
  description:
    "Discover verified fashion brands and independent designers on FaanKs. Shop clothing, fabrics, shoes, bags, and accessories with escrow-protected checkout and nationwide delivery.",
  keywords: [
    "FaanKs",
    "fashion marketplace",
    "buy clothes online Nigeria",
    "Nigerian fashion",
    "online shopping Nigeria",
    "verified sellers",
    "Ankara fashion",
    "clothing store",
    "accessories Nigeria",
  ],
  authors: [{ name: "FaanKs" }],
  creator: "FaanKs",
  publisher: "FaanKs",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: SITE_URL,
    siteName: "FaanKs",
    title: "FaanKs — Fashion & Lifestyle Marketplace",
    description:
      "Shop verified fashion brands, curated collections, and quality materials on FaanKs with escrow-protected checkout.",
    images: [
      {
        url: "/logo.png",
        width: 1000,
        height: 353,
        alt: "FaanKs Fashion Marketplace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FaanKs — Fashion & Lifestyle Marketplace",
    description:
      "Discover verified fashion brands and sellers on FaanKs with secure escrow payments.",
    images: ["/logo.png"],
    creator: "@faanks",
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-192x192.png?v=2", sizes: "192x192", type: "image/png" },
      { url: "/favicon.png?v=2", sizes: "512x512", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico?v=2" }],
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
};

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

import NetworkStatusListener from "./components/NetworkStatusListener";
import QueryProvider from "./providers/QueryProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${playfair.variable} antialiased`}
        suppressHydrationWarning
      >
        <QueryProvider>
          <NetworkStatusListener />
          {children}
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
            limit={1}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
