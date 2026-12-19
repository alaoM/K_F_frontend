import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: 'Reset Account Password',
  description: 'Set a new password for your FaanKs account using your verified password reset link.',
  robots: { index: false, follow: false },
};

export default function RouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
