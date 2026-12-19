import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'About FaanKs',
  description: 'Learn about FaanKs, our mission to connect shoppers with verified fashion brands, and how our escrow-protected marketplace supports buyers and merchants.',
  alternates: { canonical: '/about' },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
