import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Review the FaanKs Terms and Conditions covering marketplace usage, escrow payment protection, shipping obligations, and dispute resolution.',
  alternates: { canonical: '/terms' },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
