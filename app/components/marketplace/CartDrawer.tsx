'use client';

import React from 'react';
import { formatCurrency } from '@/helpers/functions';
import { useCartStore } from '@/store/useCartStore';
import { useAuth } from '@/context/AuthContext';
import { useShippingConfig, computeDeliveryFee } from '@/hooks/useShippingConfig';
import { isNigeria } from '@/lib/nigeriaLocations';
import { X, Plus, Minus, Trash2, ShoppingCart, ArrowRight, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const router = useRouter();
  const { items, updateQuantity, removeItem, getTotalPrice } = useCartStore();
  const { user } = useAuth();
  const { config: shippingConfig } = useShippingConfig();

  const isNigeriaBuyer = isNigeria(user?.shippingCountry);
  const totalItemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = getTotalPrice();
  const deliveryFee =
    items.length > 0 ? computeDeliveryFee(subtotal, shippingConfig, user?.shippingCountry) : 0;
  const estimatedTotal = subtotal + deliveryFee;
  const showFreeShippingProgress =
    isNigeriaBuyer && shippingConfig.freeDeliveryEnabled && shippingConfig.freeDeliveryThreshold > 0;
  const freeShippingProgress = showFreeShippingProgress
    ? Math.min(100, Math.round((subtotal / shippingConfig.freeDeliveryThreshold) * 100))
    : 0;

  return (
    <>
      {/* Backdrop Fade Overlay */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-[250] transition-opacity duration-300 animate-in fade-in"
        />
      )}

      {/* Slide-in Drawer Panel from Right */}
      <div
        className={`fixed top-0 right-0 h-full w-[380px] sm:w-[420px] max-w-full bg-white z-[260] shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col rounded-none select-none ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 bg-[#042972] text-white flex justify-between items-center shrink-0 border-b-2 border-white/10">
          <div className="flex items-center gap-2.5">
            <ShoppingCart size={18} className="text-[#f6c947]" />
            <h3 className="font-black text-xs uppercase tracking-widest text-white">
              Shopping Cart ({totalItemCount})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 transition-colors rounded-lg cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free Shipping Progress Indicator (only when admin enables threshold) */}
        {items.length > 0 && showFreeShippingProgress && (
          <div className="p-3.5 bg-gray-50 border-b border-gray-200">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider mb-1.5 text-[#111111]">
              <span>
                {subtotal >= shippingConfig.freeDeliveryThreshold ? (
                  <span className="text-emerald-700 font-bold">You qualify for Free Delivery!</span>
                ) : (
                  <span>
                    Add <strong>{formatCurrency(shippingConfig.freeDeliveryThreshold - subtotal)}</strong> for Free Delivery
                  </span>
                )}
              </span>
              <span>{freeShippingProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-gray-200 rounded-xl overflow-hidden">
              <div
                className="h-full bg-[#f6c947] transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body / Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 gap-4 text-center py-12">
              <div className="w-16 h-16 bg-gray-100 border border-gray-200 flex items-center justify-center rounded-full text-[#111111]">
                <ShoppingCart size={26} />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-black uppercase tracking-wider text-[#111111]">Your cart is currently empty</p>
                <p className="text-[11px] text-gray-400">Discover premium fashion items and verified merchant collections</p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  router.push('/collections');
                }}
                className="text-xs font-black uppercase tracking-wider text-[#111111] bg-[#f6c947] border border-[#f6c947] px-6 py-2.5 hover:bg-[#042972] hover:text-[#f6c947] hover:border-[#111111] transition-all rounded-lg cursor-pointer mt-2"
              >
                Explore Marketplace
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {items.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                  <div className="flex gap-3.5">
                    {/* Item Thumbnail */}
                    <div className="relative w-20 h-24 border border-gray-200 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                      <Image
                        src={item.primaryImage || '/placeholder.png'}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Item Information */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-black text-xs text-[#111111] uppercase tracking-tight line-clamp-2">
                        {item.title}
                      </h4>

                      {/* Variant details if present */}
                      {(item.color || item.size) && (
                        <div className="flex items-center gap-2 flex-wrap pt-0.5">
                          {item.color && (
                            <span className="inline-flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 text-[9px] font-bold text-gray-800 border border-gray-200">
                              {item.colorHex && (
                                <span
                                  className="w-2 h-2 rounded-full border border-gray-400 shrink-0"
                                  style={{ backgroundColor: item.colorHex }}
                                />
                              )}
                              <span>{item.color}</span>
                            </span>
                          )}
                          {item.size && (
                            <span className="inline-block bg-gray-100 px-1.5 py-0.5 text-[9px] font-mono font-bold text-gray-800 border border-gray-200">
                              Size: {item.size}
                            </span>
                          )}
                        </div>
                      )}

                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        Unit Price: {formatCurrency(item.price)}
                      </p>
                      <p className="text-xs font-black text-[#111111] pt-0.5">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>

                  {/* Quantity Increment Controls & Remove Action */}
                  <div className="flex justify-between items-center pt-1">
                    <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white">
                      <button
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 disabled:opacity-30 rounded-lg text-gray-700 transition-colors cursor-pointer"
                        disabled={item.quantity <= 1}
                        onClick={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={11} />
                      </button>

                      <span className="w-8 text-center text-xs font-black text-[#111111]">
                        {item.quantity}
                      </span>

                      <button
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-lg text-gray-700 transition-colors cursor-pointer"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={11} />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-1 text-gray-400 hover:text-rose-600 transition-colors flex items-center gap-1 text-[10px] font-black uppercase tracking-wider cursor-pointer"
                      title="Remove item from bag"
                    >
                      <Trash2 size={13} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer / Checkout CTA */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 space-y-3.5 shrink-0 bg-white border-t-2 border-gray-200 shadow-lg">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between items-center font-bold uppercase tracking-wider text-gray-600">
                <span>Cart Subtotal</span>
                <span className="text-[#111111]">{formatCurrency(subtotal)}</span>
              </div>
              {(deliveryFee > 0 || showFreeShippingProgress) && (
                <div className="flex justify-between items-center font-bold uppercase tracking-wider text-gray-600">
                  <span>{isNigeriaBuyer ? 'Delivery Fee' : 'Delivery Fee (International)'}</span>
                  <span className={deliveryFee === 0 ? 'text-emerald-700 font-black' : 'text-[#111111]'}>
                    {deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center font-black uppercase tracking-wider text-[#111111] pt-1.5 border-t border-gray-200">
                <span>Total</span>
                <span className="text-base font-black text-[#111111]">{formatCurrency(estimatedTotal)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              <ShieldCheck size={13} className="text-emerald-600" />
              <span>Escrow protected checkout</span>
            </div>

            <div className="space-y-2 pt-1">
              <button
                onClick={() => {
                  onClose();
                  router.push('/checkout');
                }}
                className="w-full bg-[#f6c947] text-[#111111] border-2 border-[#f6c947] hover:bg-[#042972] hover:text-[#f6c947] hover:border-[#111111] py-3 text-xs font-black uppercase tracking-widest transition-all rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={14} />
              </button>

              <button
                onClick={() => {
                  onClose();
                  router.push('/cart');
                }}
                className="w-full bg-white text-[#111111] border-2 border-[#111111] hover:bg-[#042972] hover:text-white py-2.5 text-xs font-black uppercase tracking-widest transition-all rounded-lg text-center cursor-pointer"
              >
                View Full Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}