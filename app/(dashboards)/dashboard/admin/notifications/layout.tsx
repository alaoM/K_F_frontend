import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin System Notifications',
  description: 'Track real-time FaanKs administrative alerts for escalated disputes, merchant payout requests, seller applications, and inquiries.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
