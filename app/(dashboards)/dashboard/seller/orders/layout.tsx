import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Seller Orders & Fulfillment',
  description: 'Track incoming customer orders for your FaanKs store, print packing invoices, export sales CSVs, and mark items as shipped.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
