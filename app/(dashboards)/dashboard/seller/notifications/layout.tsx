import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Seller Activity & Notifications',
  description: 'View real-time order alerts, delivery confirmations, escrow payout updates, and dispute notifications for your FaanKs store.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
