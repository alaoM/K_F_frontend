import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Platform Settings',
  description: 'Configure global FaanKs commission rates, Paystack and Flutterwave gateway fee formulas, alert channels, and admin security.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
