'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X, Heart, Trash2, ShoppingCart, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useCartStore } from '@/store/useCartStore';
import { formatCurrency } from '@/helpers/functions';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenCart?: () => void;
}

export default function WishlistDrawer({ open, onClose, onOpenCart }: WishlistDrawerProps) {
  const router = useRouter();
  const { items, removeItem, clearWishlist } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);

  const handleMoveToCart = (item: (typeof items)[number]) => {
    addItem(
      {
        id: item.id,
        title: item.title,
        description: '',
        price: item.price,
        stock: item.stock ?? 10,
        primaryImage: item.primaryImage,
        otherImages: [],
        categoryId: '',
        views: 0,
        attributes: {},
        status: 'published',
        material: item.material,
        seller: { id: item.sellerId || '', businessName: item.businessName || 'FaanKs Merchant' },
      },
      1
    );
    toast.success('Added to Cart');
    onClose();
    if (onOpenCart) onOpenCart();
  };

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-[250] transition-opacity duration-300 animate-in fade-in"
        />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-[380px] sm:w-[420px] max-w-full bg-white z-[260] shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col select-none ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#042972] text-white flex justify-between items-center shrink-0 border-b-2 border-white/10">
          <div className="flex items-center gap-2.5">
            <Heart size={18} className="text-[#f6c947] fill-[#f6c947]" />
            <h3 className="font-black text-xs uppercase tracking-widest text-white">
              Saved Favorites ({items.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 transition-colors rounded-lg cursor-pointer"
            aria-label="Close favorites drawer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-4 text-center py-12">
              <div className="w-16 h-16 bg-gray-100 border border-gray-200 flex items-center justify-center rounded-full text-[#111111]">
                <Heart size={26} />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black uppercase tracking-wider text-[#111111]">
                  No favorites saved yet
                </p>
                <p className="text-[11px] text-gray-400 max-w-[240px]">
                  Tap the heart icon on any product to save it here for later.
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  router.push('/collections');
                }}
                className="text-xs font-black uppercase tracking-wider text-[#111111] bg-[#f6c947] border border-[#f6c947] px-6 py-2.5 hover:bg-[#042972] hover:text-[#f6c947] hover:border-[#111111] transition-all rounded-lg cursor-pointer mt-2"
              >
                Explore Collections
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {items.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex gap-3.5">
                    <Link
                      href={`/products/${item.id}`}
                      onClick={onClose}
                      className="relative w-20 h-24 border border-gray-200 shrink-0 rounded-xl overflow-hidden bg-gray-100 block"
                    >
                      <Image
                        src={item.primaryImage || '/placeholder.png'}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.id}`}
                            onClick={onClose}
                            className="font-black text-xs text-[#111111] uppercase tracking-tight line-clamp-2 hover:text-[#f6c947] transition-colors"
                          >
                            {item.title}
                          </Link>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors cursor-pointer shrink-0"
                            aria-label="Remove from favorites"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        {item.businessName && (
                          <p className="text-[10px] font-semibold text-gray-400 uppercase mt-0.5 truncate">
                            {item.businessName}
                          </p>
                        )}
                        <p className="text-xs font-black text-[#111111] mt-1">
                          {formatCurrency(item.price)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => handleMoveToCart(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#042972] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] text-[10px] font-black uppercase tracking-wider py-2 px-3 rounded-lg transition-colors cursor-pointer"
                        >
                          <ShoppingCart size={12} />
                          Add to Cart
                        </button>
                        <Link
                          href={`/products/${item.id}`}
                          onClick={onClose}
                          className="inline-flex items-center justify-center border border-gray-200 hover:border-[#111111] text-[#111111] text-[10px] font-bold uppercase px-2.5 py-2 rounded-lg transition-colors"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-3 shrink-0">
            <button
              onClick={() => {
                clearWishlist();
                toast.info('Favorites cleared');
              }}
              className="text-[11px] font-bold uppercase tracking-wider text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
            >
              Clear All
            </button>
            <Link
              href="/collections"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 bg-[#f6c947] text-[#111111] hover:bg-[#042972] hover:text-[#f6c947] px-5 py-2.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition-colors"
            >
              Continue Shopping <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
