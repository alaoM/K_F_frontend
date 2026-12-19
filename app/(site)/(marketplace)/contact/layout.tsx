import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Contact Support & Help Center',
  description: 'Get in touch with the FaanKs support team for order assistance, seller onboarding questions, escrow inquiries, and partnership requests.',
  alternates: { canonical: '/contact' },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
