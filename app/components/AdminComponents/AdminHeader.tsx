'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  User,
  ChevronDown,
  Menu,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Store
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import NotificationBell from './NotificationBell';

interface AdminHeaderProps {
  onToggleMobileSidebar?: () => void;
}

const AdminHeader: React.FC<AdminHeaderProps> = ({ onToggleMobileSidebar }) => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const basePath = user?.role === 'admin' ? '/dashboard/admin' : '/dashboard/seller';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`${basePath}/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="h-16 bg-white border-b-2 border-gray-200 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-30 shadow-xs gap-3 font-sans">
      {/* Mobile Sidebar Toggler + Search Bar */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        {onToggleMobileSidebar && (
          <button
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 bg-[#111111] text-[#f6c947] border border-[#111111] hover:bg-[#f6c947] hover:text-[#111111] rounded-none transition-colors cursor-pointer shrink-0"
            aria-label="Toggle Navigation Drawer"
          >
            <Menu size={18} />
          </button>
        )}

        <form onSubmit={handleSearchSubmit} className="flex border-2 border-gray-200 focus-within:border-[#111111] rounded-none overflow-hidden w-full transition-colors">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products, orders, catalog..."
            className="flex-1 min-w-0 px-3.5 py-1.5 outline-none text-xs font-medium placeholder:text-gray-400 bg-white"
          />
          <button
            type="submit"
            className="bg-[#f6c947] hover:bg-[#111111] text-[#111111] hover:text-[#f6c947] px-3.5 sm:px-4 font-bold flex items-center justify-center transition-colors rounded-none shrink-0 cursor-pointer"
          >
            <Search size={15} />
          </button>
        </form>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 sm:gap-6 shrink-0">
        <NotificationBell />

        {/* User Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <div
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-3 border-l-2 border-gray-200 pl-3 sm:pl-6 cursor-pointer group select-none"
          >
            <div className="text-right hidden sm:block">
              <p className="text-xs font-black uppercase tracking-wider text-[#111111] group-hover:text-[#f6c947] transition-colors">
                {user?.fullName || 'User'}
              </p>
              <div className="flex justify-end mt-0.5">
                <span className="bg-[#111111] text-[#f6c947] text-[9px] font-black uppercase tracking-widest px-1.5 py-0.2 rounded-none">
                  {user?.role === 'admin' ? 'Platform Admin' : user?.role === 'seller' ? 'Verified Seller' : 'Portal'}
                </span>
              </div>
            </div>

            <div className="w-9 h-9 rounded-none bg-gray-100 border-2 border-[#111111] flex items-center justify-center overflow-hidden shrink-0 shadow-xs group-hover:border-[#f6c947] transition-colors">
              {user?.userAvatar ? (
                <Image src={user.userAvatar} alt="avatar" width={36} height={36} className="object-cover" />
              ) : (
                <User size={18} className="text-gray-500" />
              )}
            </div>

            <ChevronDown
              size={14}
              className={`text-gray-400 group-hover:text-[#111111] transition-transform duration-200 hidden sm:block ${
                isDropdownOpen ? 'rotate-180 text-[#111111]' : ''
              }`}
            />
          </div>

          {/* Dropdown Menu Panel */}
          {isDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-200 shadow-2xl z-50 rounded-none animate-in fade-in slide-in-from-top-2 duration-150 divide-y divide-gray-100">
              {/* User Header */}
              <div className="p-4 bg-gray-50/80">
                <p className="text-xs font-black uppercase tracking-wide text-[#111111] truncate">
                  {user?.fullName || 'My Account'}
                </p>
                <p className="text-[11px] text-gray-500 truncate mt-0.5">{user?.email}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="bg-[#111111] text-[#f6c947] text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-none flex items-center gap-1">
                    <ShieldCheck size={11} />
                    {user?.role === 'admin' ? 'Administrator' : 'Merchant'}
                  </span>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="p-2 space-y-0.5 text-xs font-bold text-gray-700">
                <Link
                  href={basePath}
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-[#111111] hover:text-[#f6c947] transition-colors rounded-none"
                >
                  <LayoutDashboard size={14} />
                  <span>Dashboard Overview</span>
                </Link>

                <Link
                  href={`${basePath}/products`}
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-[#111111] hover:text-[#f6c947] transition-colors rounded-none"
                >
                  <Package size={14} />
                  <span>My Products</span>
                </Link>

                <Link
                  href={`${basePath}/orders`}
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-[#111111] hover:text-[#f6c947] transition-colors rounded-none"
                >
                  <ShoppingBag size={14} />
                  <span>Orders & Escrow</span>
                </Link>

                <Link
                  href={`${basePath}/settings`}
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-[#111111] hover:text-[#f6c947] transition-colors rounded-none"
                >
                  <Settings size={14} />
                  <span>Store Settings</span>
                </Link>
              </div>

              {/* Switch to Storefront */}
              <div className="p-2 bg-gray-50/50">
                <Link
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center justify-between px-3 py-2 text-xs font-black uppercase tracking-wider text-[#111111] hover:bg-[#f6c947] transition-colors rounded-none"
                >
                  <span className="flex items-center gap-2">
                    <Store size={14} />
                    <span>View Marketplace</span>
                  </span>
                  <ExternalLink size={12} />
                </Link>
              </div>

              {/* Logout Action */}
              <div className="p-2">
                <button
                  onClick={() => {
                    setIsDropdownOpen(false);
                    logout(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-black uppercase tracking-wider text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer rounded-none"
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;

