import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Customer & User Directory',
  description: 'Search, manage, suspend, restore, and inspect buyer and seller accounts across the FaanKs marketplace.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
