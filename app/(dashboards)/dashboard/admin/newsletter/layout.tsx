import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Newsletter Subscribers',
  description: 'View active and unsubscribed FaanKs newsletter subscribers, filter by status, and export mailing lists to CSV.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
