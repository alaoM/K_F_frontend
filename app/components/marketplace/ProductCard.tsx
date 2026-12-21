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
    e.stopPropagation();
    const added = toggleWishlist(product);
    if (added) {
      toast.success('Added to Favorites');
    } else {
      toast.info('Removed from Favorites');
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem(product, 1);
    onCartOpen();
    toast.success('Added to Cart 🛒');
  };

  return (
    <div
      className="group bg-white rounded-xl border border-gray-200 hover:border-[#222222] hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. PRODUCT IMAGE AREA */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-50">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          <Image
            src={isHovered && product.otherImages?.length ? product.otherImages[0] : (product.primaryImage || '/placeholder.png')}
            alt={product.title || 'Product'}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* BADGES */}
        <div className="absolute top-2 left-2 z-10 flex flex-wrap gap-1">
          <span className="bg-[#111111] text-white text-[9px] font-black px-2.5 py-0.5 uppercase tracking-widest rounded-full">
            New
          </span>
          {product.material && (
            <span className="bg-white/95 text-[#111111] border border-gray-200 text-[9px] font-bold px-2 py-0.5 uppercase tracking-wider rounded-full">
              {product.material}
            </span>
          )}
        </div>

        {/* OVERLAY QUICK ACTIONS */}
        <div className="absolute inset-x-0 bottom-0 p-2.5 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-white/95 backdrop-blur-md flex justify-center gap-2 border-t border-gray-200 z-20">
          <button
            onClick={handleToggleWishlist}
            title={isSaved ? 'Remove from Favorites' : 'Add to Favorites'}
            aria-label={isSaved ? 'Remove from Favorites' : 'Add to Favorites'}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
              isSaved
                ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100'
                : 'border-gray-200 text-gray-700 hover:bg-[#f6c947] hover:border-[#f6c947] hover:text-[#111111]'
            }`}
          >
            <Heart size={15} className={isSaved ? 'fill-red-500' : ''} />
          </button>
          <button
            onClick={() => onQuickView(product)}
            title="Quick View"
            className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-[#f6c947] hover:border-[#f6c947] hover:text-[#111111] transition-all cursor-pointer"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={handleAddToCart}
            title="Add to Cart"
            className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-[#f6c947] hover:border-[#f6c947] hover:text-[#111111] transition-all cursor-pointer"
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>

      {/* 2. PRODUCT CONTENT AREA */}
      <div className="p-3.5 flex flex-col justify-between flex-1 bg-white">
        <div>
          {product.seller?.businessName && (
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">
              {product.seller.businessName}
            </span>
          )}
          <Link href={`/products/${product.id}`}>
            <h3 className="text-xs md:text-sm font-bold text-[#222222] uppercase tracking-wide group-hover:text-[#f6c947] transition-colors line-clamp-1">
              {product.title}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-black text-[#222222]">
              {formatCurrency(product.price)}
            </span>
            {product.oldPrice && (
              <span className="text-[10px] text-gray-400 line-through font-medium">
                {formatCurrency(product.oldPrice)}
              </span>
            )}
          </div>

          {/* RATING */}
          <div className="flex items-center gap-1">
            <Star
              size={11}
              fill={product.reviewCount && product.reviewCount > 0 ? "#fca311" : "none"}
              stroke={product.reviewCount && product.reviewCount > 0 ? "#fca311" : "#9ca3af"}
            />
            <span className="text-[11px] font-bold text-gray-600">
              {product.reviewCount && product.reviewCount > 0 && product.averageRating
                ? Number(product.averageRating).toFixed(1)
                : '0.0'}
            </span>
            {product.reviewCount && product.reviewCount > 0 ? (
              <span className="text-[10px] text-gray-400">({product.reviewCount})</span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
