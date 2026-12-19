import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Seller Verification Queue',
  description: 'Review pending merchant onboarding applications, inspect store profiles and banking details, and approve or reject sellers on FaanKs.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
