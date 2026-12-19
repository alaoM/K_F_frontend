import type { Metadata } from 'next'
import Dashboard from '@/app/components/AdminComponents/Dashboard'
import React from 'react'

export const metadata: Metadata = {
  title: 'Seller Dashboard Overview',
  description:
    'Track your FaanKs store sales, revenue trends, product views, top-performing items, and active catalog inventory.',
  robots: { index: false, follow: false },
}

const Page = () => {
  return (
    <div><Dashboard /></div>
  )
}

export default Page
