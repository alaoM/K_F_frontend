'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import {
  Search,
  User as UserIcon,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  LogOut,
  Package,
  Sparkles,
  Store,
  ArrowRight,
  Flame,
  ShieldCheck,
  FolderTree,
  Headphones,
  Heart,
  MessageSquare,
  Mail,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useAuth } from '@/context/AuthContext';
import NotificationBell from './AdminComponents/NotificationBell';
import CartDrawer from './marketplace/CartDrawer';
import WishlistDrawer from './marketplace/WishlistDrawer';
import { useCategories } from '@/hooks/useCategories';
import { useDebounce } from '@/hooks/useDebounce';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';

export interface CategoryItem {
  id: string;
  name: string;
  slug?: string;
  image?: string;
  icon?: string;
  parentId?: string;
  parent?: { id: string };
  children?: CategoryItem[];
}

interface ProductSearchResult {
  id: string;
  title: string;
  price: number;
  primaryImage?: string;
  category?: { name: string };
  seller?: { businessName: string };
}

function countTotalDescendants(cat: CategoryItem): number {
  if (!cat.children || cat.children.length === 0) return 0;
  return cat.children.reduce((acc, child) => acc + 1 + countTotalDescendants(child), 0);
}

/* -------------------------------------------------------------------------- */
/* RECURSIVE MOBILE ACCORDION CATEGORY NODE                                   */
/* -------------------------------------------------------------------------- */
const RecursiveMobileCategory: React.FC<{
  category: CategoryItem;
  depth: number;
  onClose: () => void;
}> = ({ category, depth, onClose }) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = Boolean(category.children && category.children.length > 0);

  const depthStyles: Record<number, string> = {
    1: 'font-bold text-xs text-[#111111]',
    2: 'font-semibold text-xs text-gray-800',
    3: 'font-medium text-[11px] text-gray-700',
    4: 'font-medium text-[11px] text-gray-600',
    5: 'font-normal text-[10px] text-gray-500',
  };

  return (
    <div className={`w-full ${depth > 1 ? 'ml-3 pl-2.5 border-l border-gray-200 mt-1' : ''}`}>
      <div className="flex items-center justify-between py-1.5 group">
        <Link
          href={`/collections?category=${encodeURIComponent(category.name)}`}
          className={`${depthStyles[depth] || 'text-xs text-gray-700'} uppercase tracking-wider hover:text-[#f6c947] flex items-center gap-2 flex-1 transition-colors`}
          onClick={onClose}
        >
          {category.icon ? (
            <span className="text-sm shrink-0">{category.icon}</span>
          ) : (
            <span className="w-1.5 h-1.5 bg-[#f6c947] rounded-full shrink-0" />
          )}
          <span className="line-clamp-1">{category.name}</span>
        </Link>

        {hasChildren && (
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 text-gray-400 hover:text-[#111111] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Toggle subcategories"
          >
            <ChevronDown size={14} className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {hasChildren && isOpen && (
        <div className="space-y-1 pb-1 pt-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
          {category.children!.map((child) => (
            <RecursiveMobileCategory
              key={child.id || child.name}
              category={child}
              depth={depth + 1}
              onClose={onClose}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* RECURSIVE FLYOUT SUBTREE RENDERER                                          */
/* -------------------------------------------------------------------------- */
const RecursiveFlyoutTree: React.FC<{
  category: CategoryItem;
  depth: number;
  onClose: () => void;
}> = ({ category, depth, onClose }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = Boolean(category.children && category.children.length > 0);

  return (
    <div className={`${depth > 2 ? 'pl-2.5 ml-1.5 border-l border-gray-200 my-1' : ''}`}>
      <div className="flex items-center justify-between py-1 group/item">
        <Link
          href={`/collections?category=${encodeURIComponent(category.name)}`}
          className={`flex items-center gap-1.5 text-xs transition-all flex-1 ${
            depth === 2
              ? 'font-black text-[#111111] hover:text-[#f6c947] uppercase'
              : depth === 3
                ? 'font-semibold text-gray-700 hover:text-[#f6c947] hover:translate-x-0.5'
                : 'font-medium text-gray-500 hover:text-[#111111] hover:translate-x-0.5 text-[11px]'
          }`}
          onClick={onClose}
        >
          {category.icon && <span className="text-xs">{category.icon}</span>}
          <span className="line-clamp-1">{category.name}</span>
        </Link>

        {hasChildren && depth >= 3 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 text-gray-400 hover:text-[#111111] rounded cursor-pointer"
            title="Show more"
          >
            <ChevronDown size={11} className={`transform transition-transform duration-150 ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {hasChildren && (depth === 2 || isExpanded) && depth < 5 && (
        <div className={`space-y-0.5 ${depth === 2 ? 'pt-1.5 pb-2' : 'pt-0.5'}`}>
          {category.children!.map((child) => (
            <RecursiveFlyoutTree
              key={child.id || child.name}
              category={child}
              depth={depth + 1}
              onClose={onClose}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN NAVBAR COMPONENT                                                      */
/* -------------------------------------------------------------------------- */
const EMPTY_CATEGORIES: CategoryItem[] = [];

const NAVBAR_THEMES = {
  A: {
    bg: 'bg-[#044AD6]',
    hoverBg: 'hover:bg-[#044AD6]',
    border: 'border-[#044AD6]',
    hoverBorder: 'hover:border-[#044AD6]',
  },
  B: {
    bg: 'bg-[#042972]',
    hoverBg: 'hover:bg-[#042972]',
    border: 'border-[#042972]',
    hoverBorder: 'hover:border-[#042972]',
  },
} as const;

export default function Navbar({
  initialCategories = EMPTY_CATEGORIES,
  themeVariant = 'B',
  disableSticky = false,
  previewLabel,
}: {
  initialCategories?: CategoryItem[];
  themeVariant?: 'A' | 'B';
  disableSticky?: boolean;
  previewLabel?: string;
}) {
  const theme = NAVBAR_THEMES[themeVariant];
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const [isCatMenuOpen, setIsCatMenuOpen] = useState(false);
  const [hoveredRootCat, setHoveredRootCat] = useState<CategoryItem | null>(
    initialCategories && initialCategories.length > 0 ? initialCategories[0] : null
  );
  const [categoryFilterQuery, setCategoryFilterQuery] = useState('');
  const [mobileCatOpen, setMobileCatOpen] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery.trim(), 300);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isWishlistDrawerOpen, setIsWishlistDrawerOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSupportMenuOpen, setIsSupportMenuOpen] = useState(false);

  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const announcements = useMemo(
    () => [
      { text: 'FREE NATIONWIDE DELIVERY ON ORDERS OVER ₦50,000', icon: <Sparkles size={14} className="text-[#111111]" /> },
      { text: 'SEASONAL STYLE DEALS: UP TO 50% OFF VERIFIED BRANDS', icon: <Flame size={14} className="text-red-700" /> },
      { text: 'VERIFIED ESCROW PROTECTION FOR EVERY ORDER ON FAANKS', icon: <ShieldCheck size={14} className="text-emerald-800" /> },
    ],
    []
  );

  const { data: categoryData } = useCategories(initialCategories as any);
  const categories: CategoryItem[] = useMemo(() => {
    const list = (categoryData && categoryData.length > 0 ? categoryData : initialCategories) as CategoryItem[];
    return (list || []).filter(
      (c: any) => c.slug !== 'uncategorized' && c.name?.toLowerCase() !== 'uncategorized'
    );
  }, [categoryData, initialCategories]);

  const catMenuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const supportMenuRef = useRef<HTMLDivElement>(null);

  const cartItems = useCartStore((state) => state.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistItems = useWishlistStore((state) => state.items);
  const wishlistCount = wishlistItems.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  useEffect(() => {
    setMounted(true);
    if (categories.length > 0 && !hoveredRootCat) {
      setHoveredRootCat(categories[0]);
    }
  }, [categories, hoveredRootCat]);

  const { data: searchResultsData, isFetching: isSearching } = useQuery({
    queryKey: queryKeys.products.list({ search: debouncedSearchQuery, limit: 5 }),
    queryFn: async () => {
      const res = await fetch(`/api/products?search=${encodeURIComponent(debouncedSearchQuery)}&limit=5`);
      const json = await res.json();
      if (json && Array.isArray(json.products)) return json.products.slice(0, 5) as ProductSearchResult[];
      if (Array.isArray(json)) return json.slice(0, 5) as ProductSearchResult[];
      if (json.data && Array.isArray(json.data)) return json.data.slice(0, 5) as ProductSearchResult[];
      return [] as ProductSearchResult[];
    },
    enabled: debouncedSearchQuery.length >= 2,
    staleTime: 30 * 1000,
  });

  const searchResults: ProductSearchResult[] = useMemo(() => {
    if (!debouncedSearchQuery || debouncedSearchQuery.length < 2) return [];
    return searchResultsData || [];
  }, [debouncedSearchQuery, searchResultsData]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (catMenuRef.current && !catMenuRef.current.contains(event.target as Node)) {
        setIsCatMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (supportMenuRef.current && !supportMenuRef.current.contains(event.target as Node)) {
        setIsSupportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsMobileDrawerOpen(false);
    setIsMobileSearchOpen(false);
    setIsCatMenuOpen(false);
    setIsSearchFocused(false);
    setIsCartDrawerOpen(false);
    setIsWishlistDrawerOpen(false);
    setIsUserMenuOpen(false);
    setIsSupportMenuOpen(false);
  }, [pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileSearchOpen(false);
      setIsSearchFocused(false);
    }
  };

  const userDashboardUrl = user
    ? user.role === 'seller'
      ? '/dashboard/seller'
      : user.role === 'admin'
        ? '/dashboard/admin'
        : '/account'
    : '/login';

  const rootCategories = useMemo(() => {
    return categories.filter((c) => !c.parentId && !c.parent);
  }, [categories]);

  const displayCategories = rootCategories.length > 0 ? rootCategories : categories;

  const filteredRootCategories = useMemo(() => {
    if (!categoryFilterQuery.trim()) return displayCategories;
    const q = categoryFilterQuery.toLowerCase();
    return displayCategories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.children && c.children.some((child) => child.name.toLowerCase().includes(q)))
    );
  }, [displayCategories, categoryFilterQuery]);

  const matchingCategories = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) return [];
    const q = searchQuery.toLowerCase();
    const matches: { name: string }[] = [];

    const searchTree = (list: CategoryItem[]) => {
      for (const item of list) {
        if (item.name.toLowerCase().includes(q)) {
          matches.push({ name: item.name });
        }
        if (item.children && item.children.length > 0) {
          searchTree(item.children);
        }
      }
    };

    searchTree(displayCategories);
    return matches.slice(0, 4);
  }, [displayCategories, searchQuery]);

  return (
    <header
      className={`w-full font-sans ${
        disableSticky ? 'relative z-[110]' : 'sticky top-0 z-[100]'
      } bg-white shadow-xs transition-all duration-300`}
    >
      {previewLabel && (
        <div className={`${theme.bg} text-white text-[10px] font-black uppercase tracking-[0.2em] py-1 px-4 text-center border-b border-white/15`}>
          {previewLabel}
        </div>
      )}
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#f6c947] text-[#111111] py-2 px-4 text-[11px] font-bold uppercase tracking-widest border-b border-[#e5b836]">
        <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          {/* Dynamic Rotating Promo Ticker */}
          <div className="flex items-center gap-2 h-5 overflow-hidden">
            <div
              key={announcementIndex}
              className="flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              {announcements[announcementIndex].icon}
              <span className="font-extrabold tracking-wide line-clamp-1">
                {announcements[announcementIndex].text}
              </span>
            </div>
          </div>

          <div className="hidden lg:block text-center text-[10px] font-extrabold tracking-widest opacity-90">
            DISCOVER VERIFIED AFRICAN &amp; GLOBAL FASHION BRANDS
          </div>

          {/* Top Bar Auth & Seller CTA */}
          <div className="flex items-center gap-3 text-[10px]">
            {!mounted || !user ? (
              <>
                <Link href="/login" className="hover:opacity-75 transition-opacity font-extrabold">Login</Link>
                <span className="opacity-40">|</span>
                <Link href="/signup" className="hover:opacity-75 transition-opacity font-extrabold">Register</Link>
                <span className="opacity-40 hidden sm:inline">|</span>
                <Link
                  href="/signup?role=seller"
                  className="hover:text-black font-extrabold underline decoration-2 underline-offset-2 transition-colors hidden sm:inline"
                >
                  Sell on FaanKs
                </Link>
              </>
            ) : (
              <>
                <span className="font-medium text-black">
                  Welcome, <strong className="font-extrabold">{user.fullName?.split(' ')[0]}</strong>
                </span>
                <span className="opacity-40">|</span>
                <Link
                  href={userDashboardUrl}
                  className="font-extrabold underline decoration-2 underline-offset-2 hover:text-black"
                >
                  Dashboard
                </Link>
                {user.role !== 'seller' && user.role !== 'admin' && (
                  <>
                    <span className="opacity-40">|</span>
                    <Link
                      href="/onboarding/become-a-seller"
                      className="hover:text-black font-extrabold underline decoration-2 underline-offset-2 transition-colors"
                    >
                      Sell on FaanKs
                    </Link>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. HEADER MAIN BAR: Logo, Pill Search Bar (Yellow Search Icon), Icon-Only Account & Cart */}
      <div className="bg-white py-3.5 md:py-4 border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between gap-3 lg:gap-8">
            {/* Mobile Menu Toggler */}
            <button
              onClick={() => {
                setIsMobileDrawerOpen(true);
                setIsMobileSearchOpen(false);
                setIsSearchFocused(false);
              }}
              className="lg:hidden p-2 rounded-lg text-[#111111] hover:bg-gray-100 hover:text-[#f6c947] transition-colors focus:outline-none cursor-pointer"
              aria-label="Open mobile menu"
            >
              <Menu size={24} />
            </button>

            {/* Brand Logo (High Visibility) */}
            <div className="flex items-center shrink-0">
              <Link href="/" className="flex items-center" aria-label="FaanKs Home">
                <Image
                  src="/logo.png"
                  alt="FaanKs Logo"
                  width={220}
                  height={78}
                  priority
                  className="object-contain w-auto h-11 sm:h-12 md:h-14 max-w-[200px] sm:max-w-[220px]"
                />
              </Link>
            </div>

            {/* Desktop Pill Search Bar with Yellow Search Button */}
            <div className="hidden lg:flex flex-1 max-w-2xl mx-auto relative" ref={searchContainerRef}>
              <form onSubmit={handleSearchSubmit} className="w-full">
                <div className="relative w-full flex items-center">
                  <input
                    type="search"
                    value={searchQuery}
                    onFocus={() => setIsSearchFocused(true)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, brands, and categories..."
                    className="w-full h-11 pl-5 pr-14 bg-[#f6f6f6] border border-gray-300 rounded-full text-xs font-medium text-[#111111] placeholder-gray-400 focus:bg-white focus:border-[#f6c947] focus:ring-2 focus:ring-[#f6c947]/30 outline-none transition-all"
                  />
                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="absolute right-1 inset-y-1 w-10 bg-[#f6c947] text-[#111111] hover:bg-[#e5b836] transition-colors flex items-center justify-center rounded-full cursor-pointer shadow-xs"
                  >
                    <Search size={18} strokeWidth={2.5} />
                  </button>
                </div>
              </form>

              {/* Live Instant Search Dropdown Panel */}
              {isSearchFocused && searchQuery.trim().length >= 2 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 shadow-2xl z-[120] rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 divide-y divide-gray-100">
                  {matchingCategories.length > 0 && (
                    <div className="p-3 bg-gray-50/70">
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-1.5 mb-2">
                        <FolderTree size={12} className="text-[#f6c947]" /> Matching Categories
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {matchingCategories.map((c, i) => (
                          <Link
                            key={i}
                            href={`/collections?category=${encodeURIComponent(c.name)}`}
                            className={`bg-white border border-gray-200 rounded-full px-3 py-1 text-xs font-bold text-gray-800 ${theme.hoverBorder} hover:text-[#f6c947] ${theme.hoverBg} transition-all`}
                            onClick={() => setIsSearchFocused(false)}
                          >
                            {c.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-3 max-h-80 overflow-y-auto">
                    {isSearching ? (
                      <div className="py-6 text-center text-gray-400 text-xs flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-[#f6c947] border-t-transparent rounded-full animate-spin" />
                        <span>Searching catalog...</span>
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="space-y-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
                          Products
                        </span>
                        {searchResults.map((product) => (
                          <Link
                            key={product.id}
                            href={`/products/${product.id}`}
                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                            onClick={() => setIsSearchFocused(false)}
                          >
                            <div className="w-10 h-10 bg-gray-100 shrink-0 relative overflow-hidden border border-gray-200 rounded-lg">
                              {product.primaryImage ? (
                                <Image
                                  src={product.primaryImage}
                                  alt={product.title}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform"
                                />
                              ) : (
                                <Package size={16} className="m-auto text-gray-400" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="text-xs font-bold text-gray-900 truncate group-hover:text-[#f6c947] transition-colors">
                                {product.title}
                              </h5>
                              <p className="text-[10px] text-gray-400 font-medium">
                                {product.seller?.businessName || 'Verified Store'}
                              </p>
                            </div>
                            <span className="text-xs font-black text-[#111111] shrink-0">
                              ₦{Number(product.price).toLocaleString()}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center text-gray-400 text-xs">
                        No direct product matches for &quot;{searchQuery}&quot;
                      </div>
                    )}
                  </div>

                  <div className="p-2.5 bg-gray-50 text-center">
                    <button
                      onClick={handleSearchSubmit}
                      className="w-full py-1.5 text-xs font-black uppercase tracking-wider text-[#111111] hover:text-[#f6c947] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      View All Results for &quot;{searchQuery}&quot; <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Header Action Icons (Clean Icon-Only Support, Favorites, Account & Cart) */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Mobile Search Trigger (Yellow Icon) */}
              <button
                onClick={() => {
                  setIsMobileSearchOpen(!isMobileSearchOpen);
                  setIsMobileDrawerOpen(false);
                }}
                className="lg:hidden w-10 h-10 rounded-full bg-[#f6c947] text-[#111111] hover:bg-[#e5b836] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Search"
              >
                <Search size={19} strokeWidth={2.5} />
              </button>

              {/* Notification Bell */}
              {mounted && user && (
                <div className="flex items-center">
                  <NotificationBell />
                </div>
              )}

              {/* Customer Support Icon Button (Dropdown) */}
              <div className="relative hidden sm:block" ref={supportMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsSupportMenuOpen(!isSupportMenuOpen);
                    setIsUserMenuOpen(false);
                  }}
                  aria-label="Customer Support"
                  title="Customer Support & Help"
                  className={`w-10 h-10 rounded-full bg-[#f6f6f6] border border-gray-200 flex items-center justify-center text-[#111111] ${theme.hoverBg} hover:text-[#f6c947] ${theme.hoverBorder} transition-all cursor-pointer`}
                >
                  <Headphones size={18} />
                </button>

                {isSupportMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-200 shadow-2xl z-[120] rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className={`p-4 ${theme.bg} text-white`}>
                      <div className="flex items-center gap-2 text-[#f6c947]">
                        <Headphones size={15} />
                        <h4 className="text-xs font-black uppercase tracking-wider">FaanKs Support</h4>
                      </div>
                      <p className="text-[11px] text-gray-300 mt-1">Need help with an order, delivery, or store?</p>
                    </div>

                    <div className="p-2 space-y-1 text-xs font-bold text-gray-700">
                      <Link
                        href="/contact"
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg ${theme.hoverBg} hover:text-[#f6c947] transition-colors`}
                        onClick={() => setIsSupportMenuOpen(false)}
                      >
                        <MessageSquare size={14} />
                        <span>Contact Us &amp; Help Center</span>
                      </Link>
                      <Link
                        href="/disputes"
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg ${theme.hoverBg} hover:text-[#f6c947] transition-colors`}
                        onClick={() => setIsSupportMenuOpen(false)}
                      >
                        <ShieldCheck size={14} />
                        <span>Buyer Protection &amp; Disputes</span>
                      </Link>
                      <Link
                        href="/orders"
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg ${theme.hoverBg} hover:text-[#f6c947] transition-colors`}
                        onClick={() => setIsSupportMenuOpen(false)}
                      >
                        <Package size={14} />
                        <span>Track My Orders</span>
                      </Link>
                    </div>

                    <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50 flex items-center gap-2 text-[11px] text-gray-500">
                      <Mail size={13} className="text-[#f6c947] shrink-0" />
                      <a href="mailto:support@faanks.com" className="font-semibold hover:text-[#111111] truncate">
                        support@faanks.com
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Favorites / Wishlist Icon Button */}
              <button
                type="button"
                onClick={() => setIsWishlistDrawerOpen(true)}
                aria-label="Open Favorites"
                title="Saved Favorites"
                className={`w-10 h-10 rounded-full bg-[#f6f6f6] border border-gray-200 flex items-center justify-center text-[#111111] ${theme.hoverBg} hover:text-[#f6c947] ${theme.hoverBorder} transition-all relative cursor-pointer`}
              >
                <Heart size={18} className={mounted && wishlistCount > 0 ? 'fill-[#f6c947] text-[#111111]' : ''} />
                {mounted && wishlistCount > 0 && (
                  <span className={`absolute -top-1 -right-1 bg-[#f6c947] text-[#111111] text-[10px] font-black min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full shadow-xs border ${theme.border}`}>
                    {wishlistCount}
                  </span>
                )}
              </button>

              {/* Account Icon Button (No text beside icon) */}
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(!isUserMenuOpen);
                    setIsSupportMenuOpen(false);
                  }}
                  aria-label="Account menu"
                  title={mounted && user ? user.fullName || 'Account' : 'Account'}
                  className={`w-10 h-10 rounded-full bg-[#f6f6f6] border border-gray-200 flex items-center justify-center text-[#111111] ${theme.hoverBg} hover:text-[#f6c947] ${theme.hoverBorder} transition-all cursor-pointer`}
                >
                  <UserIcon size={19} />
                </button>

                {/* Logged-in User Dropdown */}
                {mounted && user && isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-200 shadow-2xl z-[120] rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-4 bg-gray-50 border-b border-gray-100">
                      <h4 className="text-xs font-black uppercase text-[#111111] truncate">{user.fullName || 'User'}</h4>
                      <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1.5 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#f6c947] text-[#111111]">
                        {user.role === 'seller' ? 'Verified Seller' : user.role === 'admin' ? 'Platform Admin' : 'Valued Buyer'}
                      </span>
                    </div>

                    <div className="p-2 space-y-1 text-xs font-bold text-gray-700">
                      <Link
                        href={userDashboardUrl}
                        className={`block px-3 py-2 rounded-lg ${theme.hoverBg} hover:text-[#f6c947] transition-colors`}
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        My Dashboard
                      </Link>
                      <Link
                        href="/orders"
                        className={`block px-3 py-2 rounded-lg ${theme.hoverBg} hover:text-[#f6c947] transition-colors`}
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        My Orders
                      </Link>
                      {user.role !== 'seller' && user.role !== 'admin' && (
                        <Link
                          href="/onboarding/become-a-seller"
                          className="block px-3 py-2 rounded-lg text-[#243e6b] hover:bg-blue-50 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Sell on FaanKs →
                        </Link>
                      )}
                    </div>

                    <div className="p-2 border-t border-gray-100 bg-gray-50/50">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logout(false);
                        }}
                        className="w-full px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-red-600 hover:bg-red-50 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}

                {/* Guest User Dropdown */}
                {mounted && !user && isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-200 shadow-2xl z-[120] rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-4 bg-gray-50 border-b border-gray-100">
                      <h4 className="text-xs font-black uppercase text-[#111111]">Welcome to FaanKs</h4>
                      <p className="text-[11px] text-gray-500 mt-0.5">Sign in to track orders and manage your account.</p>
                      <div className="grid grid-cols-2 gap-2 mt-3">
                        <Link
                          href="/login"
                          className={`${theme.bg} hover:bg-[#f6c947] hover:text-[#111111] text-white text-center py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors`}
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Log In
                        </Link>
                        <Link
                          href="/signup"
                          className={`bg-[#f6c947] ${theme.hoverBg} hover:text-[#f6c947] text-[#111111] text-center py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors`}
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          Register
                        </Link>
                      </div>
                    </div>

                    <div className="p-2 space-y-1 text-xs font-bold text-gray-700">
                      <Link
                        href="/onboarding/become-a-seller"
                        className="block px-3 py-2 rounded-lg text-[#243e6b] hover:bg-blue-50 transition-colors"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Sell on FaanKs →
                      </Link>
                      <Link
                        href="/orders"
                        className={`block px-3 py-2 rounded-lg ${theme.hoverBg} hover:text-[#f6c947] transition-colors`}
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Track My Orders
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Shopping Cart Icon Button (Cart icon, no text beside it) */}
              <button
                type="button"
                onClick={() => setIsCartDrawerOpen(true)}
                aria-label="Open Shopping Cart"
                title="Shopping Cart"
                className={`w-10 h-10 rounded-full bg-[#f6f6f6] border border-gray-200 flex items-center justify-center text-[#111111] ${theme.hoverBg} hover:text-[#f6c947] ${theme.hoverBorder} transition-all relative cursor-pointer`}
              >
                <ShoppingCart size={19} />
                {mounted && cartCount > 0 && (
                  <span className={`absolute -top-1 -right-1 bg-[#f6c947] text-[#111111] text-[10px] font-black min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full shadow-xs border ${theme.border}`}>
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Collapsible Mobile Pill Search Input */}
          {isMobileSearchOpen && (
            <form onSubmit={handleSearchSubmit} className="lg:hidden mt-3 pt-3 border-t border-gray-100">
              <div className="relative w-full flex items-center">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, brands, and categories..."
                  className="w-full h-10 pl-4 pr-12 bg-gray-50 border border-gray-300 text-xs font-medium text-[#111111] rounded-full outline-none focus:bg-white focus:border-[#f6c947] transition-all"
                  autoFocus
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-1 inset-y-1 w-9 bg-[#f6c947] text-[#111111] hover:bg-[#e5b836] flex items-center justify-center rounded-full cursor-pointer transition-colors"
                >
                  <Search size={16} strokeWidth={2.5} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* 3. PRODUCT-FOCUSED MAIN NAVIGATION BAR (Jumia / Shein Style) */}
      <div className={`hidden lg:block ${theme.bg} text-white relative`}>
        <div className="container mx-auto px-4 relative">
          <div className="flex items-stretch justify-between gap-2">
            {/* Left: All Categories Dropdown Trigger */}
            <div className="relative w-60 shrink-0" ref={catMenuRef}>
              <button
                onClick={() => {
                  setIsCatMenuOpen(!isCatMenuOpen);
                  if (!hoveredRootCat && displayCategories.length > 0) {
                    setHoveredRootCat(displayCategories[0]);
                  }
                }}
                className="w-full h-12 bg-[#f6c947] text-[#111111] px-5 flex items-center justify-between font-black uppercase text-xs tracking-wider transition-colors hover:bg-[#ffe074] cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Menu size={18} />
                  <span>Shop Categories</span>
                </div>
                <ChevronDown
                  size={16}
                  className={`transform transition-transform duration-200 ${isCatMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Cascading Category Flyout Panel */}
              {isCatMenuOpen && (
                <div className="absolute top-full left-0 bg-white text-[#111111] shadow-2xl border border-gray-200 z-50 animate-in fade-in slide-in-from-top-2 duration-150 rounded-b-xl overflow-hidden flex">
                  <div className="w-64 border-r border-gray-100 py-2 bg-gray-50/50 flex flex-col max-h-[460px]">
                    <div className="px-3 pb-2 border-b border-gray-200">
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          value={categoryFilterQuery}
                          onChange={(e) => setCategoryFilterQuery(e.target.value)}
                          placeholder="Filter categories..."
                          className="w-full h-8 pl-7 pr-6 text-[11px] bg-white border border-gray-200 rounded-full outline-none focus:border-[#f6c947]"
                        />
                        <Search size={12} className="absolute left-2.5 text-gray-400" />
                        {categoryFilterQuery && (
                          <button
                            onClick={() => setCategoryFilterQuery('')}
                            className="absolute right-2.5 text-gray-400 hover:text-black cursor-pointer text-xs"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>

                    <ul className="overflow-y-auto divide-y divide-gray-100 flex-1">
                      {filteredRootCategories.map((cat) => {
                        const isSelected = hoveredRootCat?.id === cat.id;
                        const hasChildren = Boolean(cat.children && cat.children.length > 0);

                        return (
                          <li key={cat.id || cat.name} onMouseEnter={() => setHoveredRootCat(cat)}>
                            <Link
                              href={`/collections?category=${encodeURIComponent(cat.name)}`}
                              className={`px-4 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-between transition-all ${
                                isSelected
                                  ? `${theme.bg} text-[#f6c947]`
                                  : 'text-gray-800 hover:bg-gray-100 hover:text-[#111111]'
                              }`}
                              onClick={() => setIsCatMenuOpen(false)}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {cat.icon ? (
                                  <span className="text-sm shrink-0">{cat.icon}</span>
                                ) : (
                                  <Package size={14} className={isSelected ? 'text-[#f6c947]' : 'text-gray-400'} />
                                )}
                                <span className="truncate">{cat.name}</span>
                              </div>
                              {hasChildren && (
                                <ChevronRight size={13} className={isSelected ? 'text-[#f6c947]' : 'text-gray-400'} />
                              )}
                            </Link>
                          </li>
                        );
                      })}
                      {filteredRootCategories.length === 0 && (
                        <li className="p-4 text-center text-xs text-gray-400">No matching categories</li>
                      )}
                    </ul>

                    <div className="p-2.5 border-t border-gray-200 text-center bg-white">
                      <Link
                        href="/collections"
                        className="text-[10px] font-black uppercase text-[#111111] hover:text-[#f6c947] tracking-wider"
                        onClick={() => setIsCatMenuOpen(false)}
                      >
                        Browse All Collections →
                      </Link>
                    </div>
                  </div>

                  {hoveredRootCat && (
                    <div className="w-[540px] p-6 bg-white min-h-[360px] max-h-[460px] overflow-y-auto">
                      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
                        <div className="flex items-center gap-2.5">
                          {hoveredRootCat.icon && <span className="text-xl">{hoveredRootCat.icon}</span>}
                          <div>
                            <h4 className="text-sm font-black uppercase text-[#111111] tracking-tight">
                              {hoveredRootCat.name}
                            </h4>
                            <span className="text-[10px] font-semibold text-gray-400">
                              {countTotalDescendants(hoveredRootCat) > 0
                                ? `${countTotalDescendants(hoveredRootCat)} subcategories available`
                                : 'Explore verified listings'}
                            </span>
                          </div>
                        </div>

                        <Link
                          href={`/collections?category=${encodeURIComponent(hoveredRootCat.name)}`}
                          className={`${theme.bg} text-[#f6c947] rounded-lg px-3.5 py-1.5 text-[10px] font-black uppercase tracking-wider hover:bg-[#f6c947] hover:text-[#111111] transition-colors flex items-center gap-1.5`}
                          onClick={() => setIsCatMenuOpen(false)}
                        >
                          Shop All <ArrowRight size={12} />
                        </Link>
                      </div>

                      {hoveredRootCat.children && hoveredRootCat.children.length > 0 ? (
                        <div className="grid grid-cols-2 gap-4">
                          {hoveredRootCat.children.map((subcat) => (
                            <div
                              key={subcat.id || subcat.name}
                              className="bg-gray-50/70 rounded-xl p-3.5 border border-gray-100 hover:border-gray-300 transition-all"
                            >
                              <RecursiveFlyoutTree
                                category={subcat}
                                depth={2}
                                onClose={() => setIsCatMenuOpen(false)}
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-12 text-center text-gray-400">
                          <Package size={36} className="mx-auto mb-2 text-gray-300" />
                          <p className="text-xs font-semibold text-gray-600">
                            Discover verified products in {hoveredRootCat.name}.
                          </p>
                          <Link
                            href={`/collections?category=${encodeURIComponent(hoveredRootCat.name)}`}
                            className={`inline-block mt-4 ${theme.bg} text-white rounded-lg px-5 py-2 text-[10px] font-black uppercase tracking-wider hover:bg-[#f6c947] hover:text-[#111111] transition-colors`}
                            onClick={() => setIsCatMenuOpen(false)}
                          >
                            Shop {hoveredRootCat.name}
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Product-Focused Horizontal Menu (Dynamic Categories + Collections + Stores) */}
            <nav className="flex items-center gap-1 flex-1 pl-4 overflow-visible min-w-0">
              <Link
                href="/collections"
                className={`px-3 py-3.5 text-xs font-black uppercase tracking-wider whitespace-nowrap transition-colors ${
                  pathname === '/collections' ? 'text-[#f6c947]' : 'text-white hover:text-[#f6c947]'
                }`}
              >
                All Collections
              </Link>

              {displayCategories.slice(0, 6).map((cat, idx) => {
                const hasSub = Boolean(cat.children && cat.children.length > 0);
                return (
                  <div
                    key={cat.id || cat.name}
                    className={`relative group/cat px-2.5 py-3.5 items-center shrink-0 ${idx >= 4 ? 'hidden xl:flex' : 'flex'}`}
                  >
                    <Link
                      href={`/collections?category=${encodeURIComponent(cat.name)}`}
                      className="text-xs font-bold uppercase tracking-wider text-gray-200 hover:text-[#f6c947] transition-colors flex items-center gap-1 whitespace-nowrap"
                    >
                      <span className="max-w-[135px] truncate">{cat.name}</span>
                      {hasSub && (
                        <ChevronDown size={11} className="opacity-70 group-hover/cat:rotate-180 transition-transform duration-200" />
                      )}
                    </Link>

                    {hasSub && (
                      <div className="absolute top-full left-0 w-60 bg-white text-[#111111] shadow-2xl border border-gray-200 rounded-b-xl py-2 opacity-0 invisible group-hover/cat:opacity-100 group-hover/cat:visible transition-all duration-150 z-50">
                        <div className="px-4 py-1.5 border-b border-gray-100 flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">{cat.name}</span>
                          <Link
                            href={`/collections?category=${encodeURIComponent(cat.name)}`}
                            className="text-[10px] font-black uppercase text-[#f6c947] hover:underline"
                          >
                            View All
                          </Link>
                        </div>
                        <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                          {cat.children!.map((child) => (
                            <Link
                              key={child.id || child.name}
                              href={`/collections?category=${encodeURIComponent(child.name)}`}
                              className={`block px-4 py-2 text-xs font-semibold text-gray-700 ${theme.hoverBg} hover:text-[#f6c947] transition-colors`}
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              <Link
                href="/shops"
                className={`ml-auto px-3 py-3.5 text-xs font-black uppercase tracking-wider whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                  pathname === '/shops' ? 'text-[#f6c947]' : 'text-[#f6c947] hover:text-white'
                }`}
              >
                <Store size={14} />
                <span>Verified Stores</span>
              </Link>
            </nav>
          </div>
        </div>
      </div>

      {/* 4. MOBILE OFF-CANVAS SLIDE-OUT DRAWER (Product-Focused) */}
      <div
        className={`fixed inset-0 z-[200] lg:hidden transition-all duration-300 ${
          isMobileDrawerOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 ease-in-out ${
            isMobileDrawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setIsMobileDrawerOpen(false)}
        />

        <div
          className={`fixed top-0 left-0 w-[300px] sm:w-[350px] h-full bg-white text-[#111111] shadow-2xl flex flex-col z-20 transform transition-transform duration-300 ease-in-out ${
            isMobileDrawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-[#f8f8f8]">
            <Link href="/" onClick={() => setIsMobileDrawerOpen(false)}>
              <Image src="/logo.png" alt="FaanKs Logo" width={150} height={52} className="object-contain w-auto h-10" />
            </Link>
            <button
              onClick={() => setIsMobileDrawerOpen(false)}
              className="w-8 h-8 flex items-center justify-center text-[#111111] hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Mobile Drawer Pill Search (Yellow Icon) */}
            <form onSubmit={handleSearchSubmit} className="w-full">
              <div className="relative w-full flex items-center">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, brands..."
                  className="w-full h-10 pl-4 pr-11 bg-gray-50 border border-gray-300 text-xs font-medium rounded-full outline-none focus:border-[#f6c947] transition-all"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-1 inset-y-1 w-8 bg-[#f6c947] text-[#111111] hover:bg-[#e5b836] flex items-center justify-center rounded-full cursor-pointer transition-colors"
                >
                  <Search size={14} strokeWidth={2.5} />
                </button>
              </div>
            </form>

            {/* Dynamic Category Tree */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setMobileCatOpen(!mobileCatOpen)}
                className="w-full p-3 bg-[#f6c947] text-[#111111] font-black uppercase text-xs tracking-wider flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Menu size={16} />
                  <span>Shop Categories</span>
                </div>
                <ChevronDown
                  size={16}
                  className={`transform transition-transform duration-200 ${mobileCatOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {mobileCatOpen && (
                <div className="bg-white p-3 divide-y divide-gray-100 max-h-80 overflow-y-auto">
                  <Link
                    href="/collections"
                    className="block py-2 text-xs font-black uppercase tracking-wider text-[#111111] hover:text-[#f6c947]"
                    onClick={() => setIsMobileDrawerOpen(false)}
                  >
                    All Collections
                  </Link>

                  <div className="pt-2 space-y-1">
                    {displayCategories.map((cat) => (
                      <RecursiveMobileCategory
                        key={cat.id || cat.name}
                        category={cat}
                        depth={1}
                        onClose={() => setIsMobileDrawerOpen(false)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Product-Focused Mobile Links */}
            <nav className="flex flex-col space-y-1">
              <Link
                href="/collections"
                className={`p-2.5 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-gray-50 hover:text-[#f6c947] border-b border-gray-100 ${
                  pathname === '/collections' ? 'text-[#f6c947]' : 'text-[#111111]'
                }`}
                onClick={() => setIsMobileDrawerOpen(false)}
              >
                All Collections
              </Link>

              <Link
                href="/shops"
                className={`p-2.5 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-gray-50 hover:text-[#f6c947] border-b border-gray-100 ${
                  pathname === '/shops' ? 'text-[#f6c947]' : 'text-[#111111]'
                }`}
                onClick={() => setIsMobileDrawerOpen(false)}
              >
                Verified Stores
              </Link>

              <Link
                href="/contact"
                className={`p-2.5 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-gray-50 hover:text-[#f6c947] border-b border-gray-100 flex items-center gap-2 ${
                  pathname === '/contact' ? 'text-[#f6c947]' : 'text-[#111111]'
                }`}
                onClick={() => setIsMobileDrawerOpen(false)}
              >
                <Headphones size={14} className="text-[#f6c947]" />
                <span>Customer Support</span>
              </Link>

              <Link
                href="/onboarding/become-a-seller"
                className={`p-2.5 rounded-lg text-xs font-black uppercase tracking-wider text-[#f6c947] ${theme.bg} my-2 text-center block`}
                onClick={() => setIsMobileDrawerOpen(false)}
              >
                Sell on FaanKs
              </Link>
            </nav>

            {/* User Account / Logout on Mobile */}
            <div className="pt-4 border-t border-gray-200">
              {mounted && user ? (
                <div className="space-y-2">
                  <Link
                    href={userDashboardUrl}
                    className="w-full block p-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-[#111111] bg-gray-100 text-center"
                    onClick={() => setIsMobileDrawerOpen(false)}
                  >
                    Dashboard ({user.fullName?.split(' ')[0]})
                  </Link>
                  <button
                    onClick={() => {
                      setIsMobileDrawerOpen(false);
                      logout(false);
                    }}
                    className="w-full p-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-white bg-red-600 text-center flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    className="p-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-[#111111] border border-gray-300 text-center hover:bg-gray-100"
                    onClick={() => setIsMobileDrawerOpen(false)}
                  >
                    Log In
                  </Link>
                  <Link
                    href="/signup"
                    className="p-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-[#111111] bg-[#f6c947] text-center font-black"
                    onClick={() => setIsMobileDrawerOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. SLIDE-IN RIGHT CART & FAVORITES DRAWERS */}
      <CartDrawer open={isCartDrawerOpen} onClose={() => setIsCartDrawerOpen(false)} />
      <WishlistDrawer
        open={isWishlistDrawerOpen}
        onClose={() => setIsWishlistDrawerOpen(false)}
        onOpenCart={() => setIsCartDrawerOpen(true)}
      />
    </header>
  );
}
