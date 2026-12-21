"use client"
import { Box, ChevronDown, Filter, Layers, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React, { useMemo, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import ProductCard from './ProductCard'
import { ProductSkeleton } from '../Loaders'
import QuickViewModal from './QuickViewModal'
import CartDrawer from './CartDrawer'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { useCategories } from '@/hooks/useCategories'
import { FASHION_MATERIALS } from '@/lib/materials'

const CATEGORY_BANNERS: Record<string, string> = {
    clothes: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1200&auto=format&fit=crop',
    shoes: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=1200&auto=format&fit=crop',
    bags: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1200&auto=format&fit=crop',
    accessories: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=1200&auto=format&fit=crop',
    electronics: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop',
    jewelry: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop',
    beauty: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=1200&auto=format&fit=crop',
}

const DEFAULT_BANNER = '/breadcrumb/breadcrumb.jpg'

const Collections = () => {
    const searchParams = useSearchParams()
    const router = useRouter()
    const categoryQuery = searchParams.get('category')
    const materialQuery = searchParams.get('material')
    const searchParamQuery = searchParams.get('search') || ''

    const [filterToggle, setFilterToggle] = useState(false)
    const [sortBy, setSortBy] = useState('Featured')
    const [quickView, setQuickView] = useState<any>(null)
    const [cartOpen, setCartOpen] = useState(false)

    const { data: categoryData } = useCategories()
    const categories = useMemo(() => categoryData || [], [categoryData])

    const updateUrlParams = (updates: { category?: string | null; material?: string | null; search?: string | null }) => {
        const params = new URLSearchParams(searchParams.toString())
        if (updates.category !== undefined) {
            if (updates.category) params.set('category', updates.category)
            else params.delete('category')
        }
        if (updates.material !== undefined) {
            if (updates.material) params.set('material', updates.material)
            else params.delete('material')
        }
        if (updates.search !== undefined) {
            if (updates.search) params.set('search', updates.search)
            else params.delete('search')
        }
        const qs = params.toString()
        router.push(qs ? `/collections?${qs}` : '/collections')
    }

    const { data: rawProducts, isLoading: loading } = useQuery({
        queryKey: queryKeys.products.list({
            category: categoryQuery,
            material: materialQuery,
            search: searchParamQuery,
        }),
        queryFn: async () => {
            const params = new URLSearchParams()
            if (categoryQuery) params.append('category', categoryQuery)
            if (materialQuery) params.append('material', materialQuery)
            if (searchParamQuery.trim()) params.append('search', searchParamQuery.trim())

            const res = await fetch(`/api/marketplace?${params.toString()}`)
            const data = await res.json()
            return Array.isArray(data) ? data : data.products || []
        },
        staleTime: 60 * 1000,
    })

    const products = useMemo<any[]>(() => {
        const list = Array.isArray(rawProducts) ? [...rawProducts] : []
        switch (sortBy) {
            case 'Price: Low to High':
                return list.sort((a, b) => Number(a.price) - Number(b.price))
            case 'Price: High to Low':
                return list.sort((a, b) => Number(b.price) - Number(a.price))
            case 'Alphabetically A-Z':
                return list.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')))
            case 'Alphabetically Z-A':
                return list.sort((a, b) => String(b.title || '').localeCompare(String(a.title || '')))
            case 'Top Rated':
                return list.sort((a, b) => Number(b.averageRating || 0) - Number(a.averageRating || 0))
            default:
                return list
        }
    }, [rawProducts, sortBy])

    // Combine curated fashion fabrics with any custom material values returned from products
    const availableMaterials = useMemo(() => {
        const set = new Set<string>(FASHION_MATERIALS)
        if (materialQuery) set.add(materialQuery)
        products.forEach((p) => {
            const mat = p?.material || p?.attributes?.material
            if (mat && String(mat).trim()) set.add(String(mat).trim())
        })
        return Array.from(set)
    }, [products, materialQuery])

    const getDynamicBannerImage = (): string => {
        if (!categoryQuery) return DEFAULT_BANNER
        const catKey = categoryQuery.toLowerCase()
        const matchedCategory = categories.find(
            c => c.name?.toLowerCase() === catKey || c.slug?.toLowerCase() === catKey
        )
        if (matchedCategory?.image) return matchedCategory.image
        if (CATEGORY_BANNERS[catKey]) return CATEGORY_BANNERS[catKey]
        if (products[0]?.primaryImage) return products[0].primaryImage
        return DEFAULT_BANNER
    }

    const currentBannerImage = getDynamicBannerImage()

    return (
        <div className='px-4 sm:px-6 lg:px-8 py-6 font-sans bg-white'>
            <div className='space-y-6 pb-20'>
                {/* DYNAMIC HERO BANNER */}
                <div className='w-full h-52 md:h-64 relative rounded-2xl border border-gray-200 overflow-hidden group bg-[#042972] shadow-sm'>
                    <Image
                        key={categoryQuery || 'all'}
                        src={currentBannerImage}
                        alt={categoryQuery || "Fashion Collection"}
                        fill
                        className='object-cover opacity-60 transition-all duration-700 group-hover:scale-105 group-hover:opacity-75'
                        priority
                    />
                    <div className='absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col items-center justify-center text-center p-6 z-10'>
                        <span className="text-[#f6c947] text-[10px] font-black uppercase tracking-[0.4em] mb-2 block">
                            {categoryQuery ? 'Category Showcase' : materialQuery ? 'Material Collection' : searchParamQuery ? 'Search Results' : 'Curated Catalog'}
                        </span>
                        <h1 className='text-3xl md:text-5xl text-white font-black uppercase tracking-tight mb-3 drop-shadow-md'>
                            {categoryQuery
                                ? `${categoryQuery} Collection`
                                : materialQuery
                                    ? `${materialQuery} Styles`
                                    : searchParamQuery
                                        ? `Results for "${searchParamQuery}"`
                                        : 'All Collections'}
                        </h1>
                        <div className='flex items-center gap-3 text-white text-[10px] font-black uppercase tracking-[0.3em] bg-black/60 border border-white/20 px-4 py-1.5 rounded-full backdrop-blur-md'>
                            <Link href="/" className="hover:text-[#f6c947] transition-colors">Home</Link>
                            <span className="opacity-40">/</span>
                            <span className='text-[#f6c947]'>{categoryQuery || materialQuery || 'Collections'}</span>
                        </div>
                    </div>
                </div>

                {/* CATEGORIES PILLS BAR */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-200 scrollbar-none">
                    <button
                        onClick={() => updateUrlParams({ category: null })}
                        className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-full whitespace-nowrap transition-colors border cursor-pointer ${
                            !categoryQuery
                                ? 'bg-[#042972] text-[#f6c947] border-[#111111]'
                                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-[#111111]'
                        }`}
                    >
                        All Categories
                    </button>
                    {categories.map((cat) => {
                        const isSelected = categoryQuery?.toLowerCase() === cat.name?.toLowerCase()
                        return (
                            <button
                                key={cat.id || cat.name}
                                onClick={() => updateUrlParams({ category: cat.name })}
                                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-full whitespace-nowrap transition-colors border cursor-pointer ${
                                    isSelected
                                        ? 'bg-[#042972] text-[#f6c947] border-[#111111]'
                                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-[#111111]'
                                }`}
                            >
                                {cat.name}
                            </button>
                        )
                    })}
                </div>

                {/* MATERIAL TYPE QUICK CHIPS */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-gray-500 shrink-0 pr-1">
                        <Layers size={13} className="text-[#f6c947]" />
                        Material:
                    </span>
                    <button
                        onClick={() => updateUrlParams({ material: null })}
                        className={`px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-full whitespace-nowrap transition-colors border cursor-pointer ${
                            !materialQuery
                                ? 'bg-[#f6c947] text-[#111111] border-[#f6c947]'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-[#111111]'
                        }`}
                    >
                        All Materials
                    </button>
                    {availableMaterials.map((mat) => {
                        const isSelected = materialQuery?.toLowerCase() === mat.toLowerCase()
                        return (
                            <button
                                key={mat}
                                onClick={() => updateUrlParams({ material: isSelected ? null : mat })}
                                className={`px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-full whitespace-nowrap transition-colors border cursor-pointer ${
                                    isSelected
                                        ? 'bg-[#f6c947] text-[#111111] border-[#f6c947]'
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-[#111111]'
                                }`}
                            >
                                {mat}
                            </button>
                        )
                    })}
                </div>

                {/* TOOLBAR (Results count, Active Filter Tags, Material Select & Sort) */}
                <div className='flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4'>
                    <div className="flex flex-wrap items-center gap-2">
                        <p className='text-xs font-bold text-gray-500 uppercase tracking-widest'>
                            Showing <span className='text-[#111111] font-black'>{products.length}</span> items
                        </p>

                        {categoryQuery && (
                            <button
                                onClick={() => updateUrlParams({ category: null })}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-[10px] font-bold uppercase text-gray-700 hover:bg-gray-200 cursor-pointer"
                            >
                                Category: {categoryQuery} <X size={11} />
                            </button>
                        )}
                        {materialQuery && (
                            <button
                                onClick={() => updateUrlParams({ material: null })}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f6c947]/25 text-[10px] font-bold uppercase text-[#111111] hover:bg-[#f6c947]/40 cursor-pointer"
                            >
                                Material: {materialQuery} <X size={11} />
                            </button>
                        )}
                        {searchParamQuery && (
                            <button
                                onClick={() => updateUrlParams({ search: null })}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-[10px] font-bold uppercase text-gray-700 hover:bg-gray-200 cursor-pointer"
                            >
                                Search: &quot;{searchParamQuery}&quot; <X size={11} />
                            </button>
                        )}
                    </div>

                    <div className='flex items-center gap-2.5 flex-wrap'>
                        {/* Compact Material Dropdown */}
                        <select
                            aria-label="Filter by Material Type"
                            value={materialQuery || ''}
                            onChange={(e) => updateUrlParams({ material: e.target.value || null })}
                            className="px-3.5 py-2 border border-gray-300 rounded-lg text-xs font-bold uppercase tracking-wider bg-white text-[#111111] outline-none focus:border-[#111111] cursor-pointer"
                        >
                            <option value="">Material: All</option>
                            {availableMaterials.map((mat) => (
                                <option key={mat} value={mat}>
                                    {mat}
                                </option>
                            ))}
                        </select>

                        {/* Sort Dropdown */}
                        <div className='relative'>
                            <button
                                onClick={() => setFilterToggle(!filterToggle)}
                                className='flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-xs font-bold uppercase tracking-wider hover:border-[#111111] transition-all bg-white cursor-pointer'
                            >
                                <Filter size={13} />
                                <span>Sort: <span className='text-[#111111]'>{sortBy}</span></span>
                                <ChevronDown size={14} className={`transition-transform ${filterToggle ? 'rotate-180' : ''}`} />
                            </button>

                            {filterToggle && (
                                <div className='absolute top-full right-0 mt-1.5 w-52 shadow-xl bg-white rounded-xl overflow-hidden z-[60] border border-gray-200 py-1'>
                                    {['Featured', 'Top Rated', 'Price: Low to High', 'Price: High to Low', 'Alphabetically A-Z', 'Alphabetically Z-A'].map((option) => (
                                        <button
                                            key={option}
                                            onClick={() => {
                                                setSortBy(option);
                                                setFilterToggle(false);
                                            }}
                                            className={`w-full text-left px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors hover:bg-[#042972] hover:text-white cursor-pointer ${sortBy === option ? 'text-[#f6c947] bg-[#042972]' : 'text-gray-600'}`}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* PRODUCT GRID */}
                {loading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <ProductSkeleton key={i} view="grid" />)}
                    </div>
                ) : products.length === 0 ? (
                    <div className="py-20 text-center flex flex-col items-center border border-gray-200 p-8 bg-gray-50 rounded-2xl">
                        <Box size={40} className="text-gray-400 mb-3" />
                        <h3 className="text-lg font-black text-[#111111] mb-1 uppercase">No products found</h3>
                        <p className="text-gray-500 text-xs font-medium max-w-sm mb-4">
                            We couldn&apos;t find any products matching your current filters
                            {materialQuery ? ` (${materialQuery})` : ''}.
                        </p>
                        <button
                            onClick={() => router.push('/collections')}
                            className="bg-[#042972] text-white hover:bg-[#f6c947] hover:text-[#111111] px-6 py-2.5 text-xs font-bold uppercase tracking-widest transition-colors rounded-lg cursor-pointer"
                        >
                            Reset All Filters
                        </button>
                    </div>
                ) : (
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
                )}
            </div>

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

export default Collections
