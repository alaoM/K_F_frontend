import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'My Account',
  description: 'Manage your FaanKs buyer profile, delivery address, order history, support disputes, and two-factor authentication security settings.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
