import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Seller Store & Payout Settings',
  description: 'Configure your FaanKs storefront profile, linked settlement bank accounts, wallet withdrawals, notification channels, and 2FA security.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
