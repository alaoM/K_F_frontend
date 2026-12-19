import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Seller Product Inventory',
  description: 'Add, edit, bulk-upload, and manage your FaanKs store products, material types, variants, pricing, and stock levels.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
