import type { Metadata } from 'next'
import CartPage from '@/app/components/marketplace/CartPage'
import React from 'react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Shopping Cart',
  description:
    'Review the fashion items in your FaanKs shopping cart, adjust quantities or order notes, and proceed to secure escrow-protected checkout.',
  robots: { index: false, follow: false },
}

const Page = () => {
  return (
    <div><CartPage /></div>
  )
}

export default Page
