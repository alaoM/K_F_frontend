'use client'

export const dynamic = 'force-dynamic'

import Disputes from '@/app/components/marketplace/accountPage/Disputes'
import Orders from '@/app/components/marketplace/accountPage/Orders'
import Profile from '@/app/components/marketplace/accountPage/Profile'
import Security from '@/app/components/marketplace/accountPage/Security'
import Sidebar from '@/app/components/marketplace/accountPage/Sidebar'
import { useAuth } from '@/context/AuthContext'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import Link from 'next/link'
import { UserCheck } from 'lucide-react'

function AccountContent() {
  const { user, isLoading } = useAuth()
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab') || 'profile'

  const [totalOrders, setTotalOrders] = useState(0)
  const [showSidebar, setShowSidebar] = useState(false)

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#111111] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-gray-200 p-8 text-center shadow-xs">
          <div className="w-16 h-16 bg-[#111111] text-[#f6c947] flex items-center justify-center mx-auto mb-4">
            <UserCheck size={30} />
          </div>
          <h2 className="text-xl font-black uppercase text-[#111111] tracking-wide">
            My Account
          </h2>
          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
            Please sign in to access your profile, order history, tickets, and account security.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href={`/login?redirect=${encodeURIComponent(`/account?tab=${tab}`)}`}
              className="w-full py-3 bg-[#111111] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] text-xs font-black uppercase tracking-wider transition-colors"
            >
              Sign In to Your Account
            </Link>
            <Link
              href="/signup"
              className="w-full py-3 bg-gray-100 text-gray-800 hover:bg-gray-200 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const renderContent = () => {
    switch (tab) {
      case 'orders':
        return <Orders setTotalOrders={setTotalOrders} />
      case 'profile':
        return <Profile user={user} />
      case 'tickets':
        return <Disputes />
      case 'security':
        return <Security />
      default:
        return <Profile user={user} />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
      <div className="max-w-7xl mx-auto">

        {/* Mobile Header */}
        <div className="lg:hidden flex justify-between items-center mb-4">
          <h1 className="text-base font-black uppercase text-[#111111]">My Account</h1>
          <button
            onClick={() => setShowSidebar(true)}
            className="px-4 py-2 bg-[#111111] text-[#f6c947] text-xs font-black uppercase tracking-wider rounded-none"
          >
            Menu
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">

          {/* Sidebar (Desktop) */}
          <div className="hidden lg:block lg:col-span-3">
            <Sidebar totalOrders={totalOrders} />
          </div>

          {/* Content */}
          <div className="col-span-1 lg:col-span-9 bg-white p-4 sm:p-6 rounded-none border border-gray-200 shadow-xs">
            {renderContent()}
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Drawer */}
      {showSidebar && (
        <div className="fixed inset-0 z-[200] flex">
          {/* Overlay */}
          <div
            className="flex-1 bg-black/60 backdrop-blur-xs"
            onClick={() => setShowSidebar(false)}
          />

          {/* Drawer */}
          <div className="w-72 bg-white h-full shadow-2xl rounded-none">
            <Sidebar
              totalOrders={totalOrders}
              onClose={() => setShowSidebar(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-[#111111] border-t-transparent rounded-full animate-spin" /></div>}>
      <AccountContent />
    </Suspense>
  )
}