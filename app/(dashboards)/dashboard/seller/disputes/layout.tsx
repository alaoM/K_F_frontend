import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Seller Store Disputes',
  description: 'Respond to buyer claims on your FaanKs store orders, share shipment proof, and track escrow mediation outcomes.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
