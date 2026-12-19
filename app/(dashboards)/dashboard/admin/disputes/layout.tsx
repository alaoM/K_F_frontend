import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Dispute Resolution Center',
  description: 'Mediate escalated buyer-seller disputes on FaanKs, review uploaded evidence, and release escrow funds or issue refunds.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
