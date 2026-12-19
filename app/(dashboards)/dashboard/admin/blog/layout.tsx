import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Admin Blog Content Manager',
  description: 'Create, edit, publish, and manage editorial fashion articles and lookbook stories on the FaanKs blog.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
