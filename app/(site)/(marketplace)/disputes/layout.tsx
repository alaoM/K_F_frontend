import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Escrow Dispute Center',
  description: 'Review and communicate on your active FaanKs order disputes, upload photo or video evidence, and request administrative mediation.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
