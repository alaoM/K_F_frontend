'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Eye, Heart, Star } from 'lucide-react';
import { formatCurrency } from '@/helpers/functions';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { toast } from 'react-toastify';

interface ProductCardProps {
  product: any;
  view: 'grid' | 'list';
  onQuickView: (p: any) => void;
  onCartOpen: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, view, onQuickView, onCartOpen }) => {
  const [isHovered, setIsHovered] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isSaved = useWishlistStore((s) => s.items.some((i) => i.id === product.id));

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    if (added) {
      toast.success('Added to Favorites');
    } else {
      toast.info('Removed from Favorites');
    }
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView(product);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    onCartOpen();
    toast.success('Added to Cart');
  };

  return (
    <div
      className="group bg-white rounded-xl border border-gray-200 hover:border-[#042972] hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. PRODUCT IMAGE AREA */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-50">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          <Image
            src={
              isHovered && product.otherImages?.length
                ? product.otherImages[0]
                : product.primaryImage || '/placeholder.png'
            }
            alt={product.title || 'Product'}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* TOP-LEFT BADGES */}
        <div className="absolute top-2 left-2 z-20 flex flex-wrap gap-1 max-w-[70%]">
          <span className="bg-[#042972] text-white text-[9px] font-black px-2.5 py-0.5 uppercase tracking-widest rounded-full shadow-xs">
            New
          </span>
          {product.material && (
            <span className="bg-white/95 text-[#111111] border border-gray-200 text-[9px] font-bold px-2 py-0.5 uppercase tracking-wider rounded-full shadow-xs">
              {product.material}
            </span>
          )}
        </div>

        {/* ALWAYS-VISIBLE TOP-RIGHT FAVORITE & QUICK VIEW CONTROLS (Works on Mobile, Tablet & Desktop) */}
        <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleToggleWishlist}
            title={isSaved ? 'Remove from Favorites' : 'Save to Favorites'}
            aria-label={isSaved ? 'Remove from Favorites' : 'Save to Favorites'}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border shadow-sm backdrop-blur-xs flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              isSaved
                ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100'
                : 'bg-white/95 border-gray-200 text-[#111111] hover:bg-[#042972] hover:border-[#042972] hover:text-[#f6c947]'
            }`}
          >
            <Heart size={15} className={isSaved ? 'fill-red-500' : ''} />
          </button>

          <button
            type="button"
            onClick={handleQuickView}
            title="Quick View"
            aria-label="Quick View"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/95 border border-gray-200 shadow-sm backdrop-blur-xs flex items-center justify-center text-[#111111] hover:bg-[#042972] hover:border-[#042972] hover:text-[#f6c947] transition-all cursor-pointer active:scale-95"
          >
            <Eye size={15} />
          </button>
        </div>
      </div>

      {/* 2. PRODUCT CONTENT AREA */}
      <div className="p-3 sm:p-3.5 flex flex-col justify-between flex-1 bg-white">
        <div>
          {product.seller?.businessName && (
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1 truncate">
              {product.seller.businessName}
            </span>
          )}
          <Link href={`/products/${product.id}`}>
            <h3 className="text-xs sm:text-sm font-bold text-[#222222] uppercase tracking-wide group-hover:text-[#042972] transition-colors line-clamp-1">
              {product.title}
            </h3>
          </Link>
        </div>

        <div className="mt-2.5 space-y-2.5">
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="text-sm font-black text-[#222222] truncate">
                {formatCurrency(product.price)}
              </span>
              {product.oldPrice && (
                <span className="text-[10px] text-gray-400 line-through font-medium">
                  {formatCurrency(product.oldPrice)}
                </span>
              )}
            </div>

            {/* RATING */}
            <div className="flex items-center gap-1 shrink-0">
              <Star
                size={11}
                fill={product.reviewCount && product.reviewCount > 0 ? '#fca311' : 'none'}
                stroke={product.reviewCount && product.reviewCount > 0 ? '#fca311' : '#9ca3af'}
              />
              <span className="text-[11px] font-bold text-gray-600">
                {product.reviewCount && product.reviewCount > 0 && product.averageRating
                  ? Number(product.averageRating).toFixed(1)
                  : '0.0'}
              </span>
            </div>
          </div>

          {/* ALWAYS-VISIBLE ADD TO CART BUTTON (Works on Mobile, Tablet & Desktop) */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full py-2 sm:py-2.5 px-3 rounded-lg bg-[#042972] hover:bg-[#f6c947] text-[#f6c947] hover:text-[#111111] text-[10px] sm:text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98"
          >
            <ShoppingCart size={13} />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
