import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Read the FaanKs Privacy Policy detailing how we collect, protect, and manage customer, merchant, and payment transaction data.',
  alternates: { canonical: '/privacy' },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
