import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Sell on FaanKs — Merchant Onboarding',
  description: 'Open your verified fashion storefront on FaanKs. Complete merchant onboarding, add your brand details, and start reaching shoppers nationwide.',
  alternates: { canonical: '/onboarding/become-a-seller' },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
