import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Platform Products',
  description: 'Inspect, filter, publish, suspend, and moderate product listings across all verified merchants on FaanKs.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
