import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Create a FaanKs Account',
  description: 'Register on FaanKs to shop verified fashion collections with escrow protection or launch your own online storefront.',
  alternates: { canonical: '/signup' },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
