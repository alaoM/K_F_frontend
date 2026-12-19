import type { Metadata } from 'next'
import Dashboard from '@/app/components/AdminComponents/Dashboard'
import React from 'react'

export const metadata: Metadata = {
  title: 'Admin Dashboard Overview',
  description:
    'Monitor FaanKs platform GMV, commission revenue, order volume, verified merchants, and pending withdrawal alerts.',
  robots: { index: false, follow: false },
}

const Page = () => {
  return (
    <div><Dashboard /></div>
  )
}

export default Page
