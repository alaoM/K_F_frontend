import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Sign In to FaanKs',
  description: 'Log in to your FaanKs buyer, seller, or administrator account with secure password and two-factor authentication.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
