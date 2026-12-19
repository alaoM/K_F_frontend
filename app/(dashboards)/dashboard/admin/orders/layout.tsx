import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Platform Orders',
  description: 'Oversee all buyer orders, merchant fulfillment statuses, escrow payment states, invoices, and CSV exports across FaanKs.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
