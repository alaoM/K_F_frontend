import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Merchant Payouts & Withdrawals',
  description: 'Review merchant withdrawal requests and authorize Paystack or Flutterwave bank transfers across FaanKs.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
