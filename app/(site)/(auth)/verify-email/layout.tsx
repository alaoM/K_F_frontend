import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Verify Your Email Address',
  description: 'Confirm your email address to activate your FaanKs account and unlock shopping and storefront features.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
