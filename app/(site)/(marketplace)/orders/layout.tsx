import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'My Orders & Shipment Tracking',
  description: 'View your FaanKs order history, track shipped items, confirm deliveries to release escrow, retry unpaid orders, or open a dispute.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
