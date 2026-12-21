'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Home,
  ShoppingCart,
  Store,
  ArrowRight,
  HelpCircle,
  Tag,
  AlertTriangle
} from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AuthProvider } from '@/context/AuthContext';

export default function NotFound() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const POPULAR_CATEGORIES = [
    { name: 'Clothing & Apparel', slug: 'clothes' },
    { name: 'Shoes & Footwear', slug: 'shoes' },
    { name: 'Bags & Luggage', slug: 'bags' },
    { name: 'Accessories', slug: 'accessories' },
    { name: 'Jewelry & Watches', slug: 'jewelry' },
    { name: 'Beauty & Skincare', slug: 'beauty' }
  ];

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#111111] font-sans antialiased selection:bg-[#f6c947] selection:text-[#111111]">
        {/* Site Navbar */}
        <Navbar />

        {/* Main 404 Experience */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-16 sm:py-24 bg-gradient-to-b from-gray-50/80 via-white to-gray-50/50">
          <div className="max-w-2xl w-full text-center space-y-8">
            {/* Top Status Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#f6c947]/20 border border-[#f6c947] text-[#111111] text-[11px] font-black uppercase tracking-widest rounded-xl shadow-xs animate-in fade-in duration-300">
              <AlertTriangle size={14} className="text-[#111111]" />
              <span>404 Error · Page or Product Missing</span>
            </div>

            {/* Big 404 Typography */}
            <div className="relative select-none">
              <h1 className="text-8xl sm:text-9xl font-black tracking-tighter text-[#111111] leading-none">
                4<span className="text-[#f6c947]">0</span>4
              </h1>
              <p className="mt-4 text-xl sm:text-2xl font-black uppercase tracking-tight text-[#111111]">
                Oops! Looks Like You&apos;re Lost in the Catalog
              </p>
              <p className="mt-2 text-xs sm:text-sm text-gray-600 max-w-lg mx-auto leading-relaxed">
                The product, page, or link you are trying to visit might have been removed,
                renamed, or is currently out of stock in our verified marketplace.
              </p>
            </div>

            {/* Direct Search Bar */}
            <div className="max-w-md mx-auto w-full">
              <form onSubmit={handleSearch} className="flex border-2 border-[#111111] bg-white shadow-md rounded-full overflow-hidden">
                <div className="relative flex-1 flex items-center">
                  <Search size={16} className="absolute left-4 text-[#f6c947]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for items, brands, or categories..."
                    className="w-full pl-11 pr-3 py-3 text-xs font-medium outline-none bg-transparent placeholder:text-gray-400"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#f6c947] text-[#111111] hover:bg-[#e5b836] px-5 sm:px-6 font-black uppercase text-xs tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                >
                  <span>Search</span>
                  <ArrowRight size={14} />
                </button>
              </form>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#042972] text-white hover:bg-[#f6c947] hover:text-[#111111] text-xs font-black uppercase tracking-widest transition-all shadow-md active:scale-98 rounded-xl"
              >
                <Home size={15} />
                <span>Back to Homepage</span>
              </Link>

              <Link
                href="/collections"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#111111] border-2 border-[#111111] hover:bg-[#042972] hover:text-white text-xs font-black uppercase tracking-widest transition-all shadow-xs active:scale-98 rounded-xl"
              >
                <ShoppingCart size={15} />
                <span>Explore Collections</span>
              </Link>

              <Link
                href="/shops"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-800 hover:bg-[#042972] hover:text-[#f6c947] text-xs font-black uppercase tracking-widest transition-all rounded-xl"
              >
                <Store size={15} />
                <span>Verified Shops</span>
              </Link>
            </div>

            {/* Popular Departments Quick Links */}
            <div className="pt-6 border-t border-gray-200">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-gray-400 mb-3">
                <Tag size={13} />
                <span>Explore Popular Departments</span>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {POPULAR_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/collections?category=${cat.slug}`}
                    className="px-3.5 py-1.5 text-xs font-bold text-gray-700 bg-white border border-gray-300 hover:border-[#111111] hover:bg-[#042972] hover:text-[#f6c947] transition-all rounded-full"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Need Help Support Contact */}
            <div className="pt-4 text-xs text-gray-500 flex items-center justify-center gap-2">
              <HelpCircle size={14} className="text-[#f6c947]" />
              <span>
                Need help finding something?{' '}
                <Link href="/contact" className="font-bold text-[#111111] underline decoration-[#f6c947] decoration-2 underline-offset-2 hover:text-[#f6c947] transition-colors">
                  Contact Our Support Team
                </Link>
              </span>
            </div>
          </div>
        </main>

        {/* Site Footer */}
        <Footer />
      </div>
    </AuthProvider>
  );
}
