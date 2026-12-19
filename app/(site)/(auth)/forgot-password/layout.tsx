import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Forgot Password',
  description: 'Request a secure password reset link for your FaanKs account to quickly regain access.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
