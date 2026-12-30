'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Truck, RefreshCw, Headphones, ShieldCheck } from 'lucide-react'
import { useCartStore } from '@/store/useCartStore'
import QuickViewModal from '@/app/components/marketplace/QuickViewModal'
import CartDrawer from '@/app/components/marketplace/CartDrawer'
import { ProductSkeleton } from '@/app/components/Loaders'
import HeroSection from '@/app/components/marketplace/HeroSection'
import CategoryBanners from '@/app/components/marketplace/CategoryChips'
import ProductCard from '@/app/components/marketplace/ProductCard'
import OfferMarquee from '@/app/components/marketplace/OfferMarquee'
import BlogSection from '@/app/components/marketplace/BlogSection'
import FollowUs from '@/app/components/marketplace/FollowUs'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { useCategories } from '@/hooks/useCategories'
import { useShippingConfig } from '@/hooks/useShippingConfig'
import { formatCurrency } from '@/helpers/functions'

interface ApiProduct {
    id: string
    title: string
    description: string
    price: number
    primaryImage: string
    otherImages?: string[]
    seller?: {
        businessName: string
    }
    views?: number
}

const mockBlogPosts = [
    {
        title: "The Future of Sustainable Fashion",
        slug: "future-of-sustainable-fashion",
        excerpt: "Sustainable fashion is no longer just a trend; it's a necessity. As we move further into 2026...",
        date: "May 16, 2026",
        image: "/img/menu/home2-blog-banner.jpg"
    },
    {
        title: "Top 10 Fashion Trends for Summer",
        slug: "summer-trends-2026",
        excerpt: "Discover the must-have styles and colors that will dominate the fashion scene this summer...",
        date: "May 14, 2026",
        image: "/img/menu/home5-blog.jpg"
    },
    {
        title: "The Rise of Virtual Fitting Rooms",
        slug: "the-rise-of-virtual-fitting-rooms",
        excerpt: "Technology is bridging the gap between physical and digital shopping experiences through VR...",
        date: "May 10, 2026",
        image: "/img/menu/home3-blog.jpg"
    }
]

export default function HomepageClient({ initialCategories = [] }: { initialCategories?: any[] }) {
    const [cartOpen, setCartOpen] = useState(false)
    const [quickView, setQuickView] = useState<any>(null)
    const [activeTab, setActiveTab] = useState('All')
    const { config: shippingConfig } = useShippingConfig()

    // Categories query
    const { data: categoryData } = useCategories(initialCategories as any)
    const categories = useMemo(() => {
        const list = (categoryData && categoryData.length > 0 ? categoryData : initialCategories) as any[]
        return list.filter(
            (c: any) => c.slug !== 'uncategorized' && c.name?.toLowerCase() !== 'uncategorized'
        )
    }, [categoryData, initialCategories])

    // Products query with TanStack Query
    const { data: rawProducts, isLoading: loading } = useQuery({
        queryKey: queryKeys.products.list({ limit: 10, category: activeTab !== 'All' ? activeTab : undefined }),
        queryFn: async () => {
            const params = new URLSearchParams()
            params.append('limit', '10')
            if (activeTab !== 'All') {
                params.append('category', activeTab)
            }
            const res = await fetch(`/api/marketplace?${params.toString()}`)
            const data = await res.json()
            return Array.isArray(data) ? data : data.products || []
        },
        staleTime: 60 * 1000,
    })

    const products: ApiProduct[] = useMemo(() => (Array.isArray(rawProducts) ? rawProducts : []), [rawProducts])

    return (
        <div className="bg-white min-h-screen">
            {/* 1. HERO SLIDER (Full-Width 16:9 Editorial Showcase) */}
            <HeroSection />

            {/* 2. OFFER MARQUEE */}
            <OfferMarquee />

            {/* 3. CATEGORY BANNERS */}
            <CategoryBanners categories={categories} />

            {/* 4. PRODUCT TAB AREA */}
            <section className="py-12 bg-[#fafafa] border-t border-gray-100">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-8">
                        <span className="text-[#f6c947] text-[10px] font-bold uppercase tracking-[0.4em] mb-2 block">
                            Curated Selection
                        </span>
                        <h2 className="text-2xl md:text-3xl font-black text-[#222222] uppercase tracking-tight">
                            Fashion Products
                        </h2>
                    </div>

                    <div className="flex justify-center gap-3 md:gap-8 mb-8 overflow-x-auto pb-2">
                        {['All', ...categories.map(c => c.name)].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`whitespace-nowrap text-xs font-black uppercase tracking-[0.25em] transition-all relative pb-2 px-1 rounded-lg ${activeTab === tab ? 'text-[#f6c947]' : 'text-gray-400 hover:text-[#222222]'
                                    }`}
                            >
                                {tab}
                                {activeTab === tab && (
                                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#f6c947]" />
                                )}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <ProductSkeleton key={i} view="grid" />)}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="py-16 text-center">
                            <p className="text-gray-400 text-xs font-medium">No products found in this category.</p>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                {products.map((p) => (
                                    <ProductCard
                                        key={p.id}
                                        product={p}
                                        view="grid"
                                        onQuickView={setQuickView}
                                        onCartOpen={() => setCartOpen(true)}
                                    />
                                ))}
                            </div>
                            <div className="text-center">
                                <Link
                                    href={activeTab !== 'All' ? `/collections?category=${encodeURIComponent(activeTab)}` : '/collections'}
                                    className="inline-flex items-center gap-2 bg-[#042972] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] px-7 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all shadow-sm"
                                >
                                    <span>View All {activeTab !== 'All' ? activeTab : 'Collections'}</span>
                                    <ArrowRight size={14} />
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* 5. SERVICE AREA */}
            <section className="py-12 border-t border-gray-200 bg-white">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <ServiceBlock
                            icon={<Truck className="text-[#f6c947]" />}
                            title={
                                shippingConfig.freeDeliveryEnabled && shippingConfig.freeDeliveryThreshold > 0
                                    ? 'Free Delivery Available'
                                    : 'Local & Global Delivery'
                            }
                            desc={
                                shippingConfig.freeDeliveryEnabled && shippingConfig.freeDeliveryThreshold > 0
                                    ? `Free over ${formatCurrency(shippingConfig.freeDeliveryThreshold)}`
                                    : shippingConfig.deliveryFee > 0
                                      ? `Standard fee: ${formatCurrency(shippingConfig.deliveryFee)}`
                                      : shippingConfig.deliveryEstimateText || 'Delivered to your doorstep'
                            }
                        />
                        <ServiceBlock icon={<RefreshCw className="text-[#f6c947]" />} title="30 Days Return" desc="Money back guarantee" />
                        <ServiceBlock icon={<Headphones className="text-[#f6c947]" />} title="Online Support" desc="24/7 dedicated support" />
                        <ServiceBlock icon={<ShieldCheck className="text-[#f6c947]" />} title="Secure Payment" desc="100% secure payment" />
                    </div>
                </div>
            </section>

            {/* 6. BLOG AREA (Reduced Size) */}
            <BlogSection posts={mockBlogPosts} />

            {/* 7. INSTAGRAM / FOLLOW US (Left as it is) */}
            <FollowUs />

            {/* MODALS */}
            {quickView && (
                <QuickViewModal
                    product={quickView}
                    onClose={() => setQuickView(null)}
                    onAddToCart={() => setCartOpen(true)}
                />
            )}
            <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        </div>
    )
}

function ServiceBlock({ icon, title, desc }: { icon: React.ReactElement; title: string; desc: string }) {
    return (
        <div className="flex items-center gap-4 group cursor-default p-4 border border-gray-100 rounded-lg hover:border-[#222222] transition-colors">
            <div className="w-12 h-12 rounded-lg bg-[#f5f5f5] flex items-center justify-center transition-all group-hover:bg-[#042972] group-hover:text-white shrink-0">
                {React.cloneElement(icon, { size: 22 } as any)}
            </div>
            <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-[#222222]">{title}</h4>
                <p className="text-[10px] text-gray-400 mt-0.5 font-bold uppercase tracking-wider">{desc}</p>
            </div>
        </div>
    )
}
