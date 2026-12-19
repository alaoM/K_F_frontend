import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Category & Commission Tree',
  description: 'Create, organize, and configure FaanKs product categories and category-specific merchant commission rates.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
