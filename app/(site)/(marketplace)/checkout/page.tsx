import type { Metadata } from 'next'
import CheckoutPage from '@/app/components/marketplace/Checkout'
import React, { Suspense } from 'react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Secure Escrow Checkout',
  description:
    'Complete your FaanKs order with Paystack or Flutterwave. Every payment is protected in escrow until your delivery is confirmed.',
  robots: { index: false, follow: false },
}

const Page = () => {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-blue-900 border-t-transparent rounded-full animate-spin" /></div>}>
      <CheckoutPage />
    </Suspense>
  )
}

export default Page
