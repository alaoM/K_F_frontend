"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Settings,
  LogOut,
  ChevronRight,
  Package,
  ClipboardList,
  X,
  Shield,
  Layers,
  Sparkles,
  FileText,
  BadgeCheck,
  Wallet,
  Mail,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

type MenuItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
};

type MenuSection = {
  section?: string;
  items: MenuItem[];
};

const adminMenuSections: MenuSection[] = [
  {
    section: "Overview",
    items: [
      { href: "/dashboard/admin", label: "Dashboard", icon: <LayoutDashboard size={17} /> },
    ],
  },
  {
    section: "Commerce & Inventory",
    items: [
      { href: "/dashboard/admin/products", label: "Products", icon: <ShoppingBag size={17} /> },
      { href: "/dashboard/admin/orders", label: "Orders", icon: <ClipboardList size={17} /> },
      { href: "/dashboard/admin/categories", label: "Categories", icon: <Package size={17} /> },
    ],
  },
  {
    section: "Users & Governance",
    items: [
      { href: "/dashboard/admin/customers", label: "Customers", icon: <Users size={17} /> },
      { href: "/dashboard/admin/verify-sellers", label: "Verify Sellers", icon: <BadgeCheck size={17} /> },
      { href: "/dashboard/admin/disputes", label: "Disputes Center", icon: <Shield size={17} /> },
      { href: "/dashboard/admin/withdrawals", label: "Payouts", icon: <Wallet size={17} /> },
    ],
  },
  {
    section: "Content & Platform",
    items: [
      { href: "/dashboard/admin/blog", label: "Blog Management", icon: <FileText size={17} /> },
      { href: "/dashboard/admin/newsletter", label: "Newsletter", icon: <Mail size={17} /> },
      { href: "/dashboard/admin/settings", label: "Settings", icon: <Settings size={17} /> },
    ],
  },
];

const sellerMenuSections: MenuSection[] = [
  {
    section: "Overview",
    items: [
      { href: "/dashboard/seller", label: "Dashboard", icon: <LayoutDashboard size={17} /> },
    ],
  },
  {
    section: "Store Management",
    items: [
      { href: "/dashboard/seller/products", label: "My Products", icon: <ShoppingBag size={17} /> },
      { href: "/dashboard/seller/orders", label: "Orders", icon: <ClipboardList size={17} /> },
      { href: "/dashboard/seller/disputes", label: "Disputes", icon: <Shield size={17} /> },
    ],
  },
  {
    section: "Store Settings",
    items: [
      { href: "/dashboard/seller/settings", label: "Settings", icon: <Settings size={17} /> },
    ],
  },
];

const buyerMenuSections: MenuSection[] = [
  {
    section: "Overview",
    items: [
      { href: "/account", label: "My Account", icon: <LayoutDashboard size={17} /> },
      { href: "/orders", label: "My Orders", icon: <ClipboardList size={17} /> },
      { href: "/account?tab=tickets", label: "My Disputes", icon: <Shield size={17} /> },
      { href: "/account?tab=security", label: "Security", icon: <Settings size={17} /> },
    ],
  },
];

const AdminSidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen = false,
  setMobileOpen,
}) => {
  const { user, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen?.(false);
  }, [pathname, setMobileOpen]);

  const role = user?.role;
  const sections: MenuSection[] = 
    role === 'admin' ? adminMenuSections :
    role === 'seller' ? sellerMenuSections :
    buyerMenuSections;

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop Overlay on Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setMobileOpen?.(false)}
        />
      )}

      {/* Modern Sleek Sidebar */}
      <aside
        className={`
        fixed top-0 left-0 h-screen bg-[#042972] text-white flex flex-col
        border-r border-white/10 transition-all duration-300 ease-in-out z-50 select-none
        ${collapsed ? "w-20" : "w-64"}
        ${mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"}
        lg:translate-x-0
      `}
      >
        {/* Header Branding */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between min-h-[72px] relative bg-[#031F56]">
          {!collapsed ? (
            <Link href="/" className="transition-transform hover:opacity-95 flex items-center bg-white/95 px-3 py-1.5 rounded-lg shadow-sm">
              <Image src="/logo.png" alt="FaanKs Logo" width={140} height={48} className="object-contain h-8 w-auto" priority />
            </Link>
          ) : (
            <Link href="/" className="w-10 h-10 bg-white rounded-lg flex items-center justify-center p-1 mx-auto shadow-md hover:scale-105 transition-transform">
              <Image src="/favicon.png" alt="FaanKs" width={32} height={32} className="object-contain w-full h-full" priority />
            </Link>
          )}

          {/* Mobile Close Button */}
          <button
            onClick={() => setMobileOpen?.(false)}
            className="lg:hidden p-1.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

          {/* Desktop Collapse Toggle Button */}
          <div className="absolute -right-3 hidden lg:block">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="flex text-[#111111] hover:text-[#f6c947] hover:bg-[#042972] border border-white/20 rounded-lg w-6 h-6 bg-[#f6c947] transition-all items-center justify-center cursor-pointer shadow-md"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <ChevronRight
                size={14}
                className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* User Role Banner */}
        {!collapsed && user && (
          <div className="px-5 py-3 border-b border-white/[0.06] bg-white/[0.02] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-blue-200/80">
                Portal Active
              </span>
            </div>
            <span className="bg-[#f6c947] text-[#111111] text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg shadow-xs">
              {user.role}
            </span>
          </div>
        )}

        {/* Menu Navigation with Grouped Sections */}
        <nav className="flex-1 py-3 overflow-y-auto space-y-4 px-2.5">
          {sections.map((sec, secIdx) => (
            <div key={secIdx} className="space-y-1">
              {!collapsed && sec.section && (
                <div className="px-3 pt-2 pb-1 text-[9px] font-black uppercase tracking-[0.2em] text-blue-200/75">
                  {sec.section}
                </div>
              )}

              <ul className="space-y-0.5">
                {sec.items.map((item) => {
                  const active = 
                    pathname === item.href || 
                    (item.href !== "/dashboard/admin" && 
                     item.href !== "/dashboard/seller" && 
                     item.href !== "/dashboard/buyer" && 
                     pathname.startsWith(item.href));

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen?.(false)}
                        title={collapsed ? item.label : undefined}
                        className={`
                          w-full flex items-center justify-between px-3 py-2.5 transition-all text-xs font-black uppercase tracking-wider rounded-lg group border-l-[3px]
                          ${active
                            ? "bg-white/[0.12] text-[#f6c947] border-[#f6c947] shadow-xs"
                            : "border-transparent text-blue-100/80 hover:text-white hover:bg-white/[0.08]"
                          }
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`transition-colors shrink-0 ${active ? "text-[#f6c947]" : "text-blue-200/80 group-hover:text-white"}`}>
                            {item.icon}
                          </span>
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </div>

                        {!collapsed && active && (
                          <div className="w-1.5 h-1.5 rounded-lg bg-[#f6c947]" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Logout CTA */}
        <div className="p-3 border-t border-white/10 bg-[#031F56]">
          <button
            onClick={() => logout()}
            className="flex items-center gap-3 text-blue-100/85 hover:text-rose-300 hover:bg-rose-500/15 px-3 py-2.5 w-full text-xs font-black uppercase tracking-wider transition-all rounded-lg cursor-pointer border border-transparent hover:border-rose-400/30"
          >
            <LogOut size={16} className="shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;