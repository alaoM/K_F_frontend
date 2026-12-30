'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCartStore } from '@/store/useCartStore'
import Image from 'next/image'
import { formatCurrency } from '@/helpers/functions'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'react-toastify'
import { Globe, Loader2, Truck } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import PaymentVerificationModal from './PaymentVerification'
import {
  COUNTRIES,
  DEFAULT_COUNTRY,
  NIGERIA_STATES,
  getLgasForState,
  formatShippingAddress,
  isNigeria,
} from '@/lib/nigeriaLocations'
import { useShippingConfig, computeDeliveryFee } from '@/hooks/useShippingConfig'

export type PaymentMethod = 'paystack' | 'flutterwave'

const GATEWAY_OPTIONS: {
  value: PaymentMethod
  label: string
  description: string
  isDefault?: boolean
}[] = [
  {
    value: 'paystack',
    label: 'Paystack',
    description: 'Cards, bank transfer, USSD',
    isDefault: true,
  },
  {
    value: 'flutterwave',
    label: 'Flutterwave',
    description: 'Cards, mobile money, bank',
  },
]

export default function CheckoutPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const { items, orderNote, setOrderNote, getTotalPrice, removeItem, clearCart } = useCartStore()
  const { user, isLoading: isAuthLoading } = useAuth()
  const { config: shippingConfig } = useShippingConfig()

  const reference =
    searchParams.get('reference') ||
    searchParams.get('tx_ref') ||
    searchParams.get('transaction_id')
  const gatewayParam =
    (searchParams.get('gateway') as PaymentMethod) ||
    (searchParams.get('tx_ref') ? 'flutterwave' : 'paystack')

  const queryClient = useQueryClient()
  const [note, setNote] = useState(orderNote || '')
  const [shippingCountry, setShippingCountry] = useState(DEFAULT_COUNTRY)
  const [shippingState, setShippingState] = useState('')
  const [shippingLga, setShippingLga] = useState('')
  const [shippingZipCode, setShippingZipCode] = useState('')
  const [streetAddress, setStreetAddress] = useState('')
  const [prefilledFromUser, setPrefilledFromUser] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('paystack')

  useEffect(() => {
    if (orderNote && !note) {
      setNote(orderNote)
    }
  }, [orderNote, note])

  const isNigeriaSelected = isNigeria(shippingCountry)
  const subtotal = getTotalPrice()
  const deliveryFee = items.length > 0 ? computeDeliveryFee(subtotal, shippingConfig, shippingCountry) : 0
  const grandTotal = subtotal + deliveryFee
  const availableLgas = isNigeriaSelected ? getLgasForState(shippingState) : []

  useEffect(() => {
    if (!isAuthLoading && !user) {
      toast.error('Please log in to checkout')
      router.push('/login?redirect=/checkout')
    }
  }, [user, isAuthLoading, router])

  useEffect(() => {
    if (!user || prefilledFromUser) return
    setShippingCountry(user.shippingCountry || DEFAULT_COUNTRY)
    if (user.shippingState) setShippingState(user.shippingState)
    if (user.shippingLga) setShippingLga(user.shippingLga)
    if (user.shippingZipCode) setShippingZipCode(user.shippingZipCode)
    if (user.address) setStreetAddress(user.address)
    setPrefilledFromUser(true)
  }, [user, prefilledFromUser])

  const placeOrderMutation = useMutation({
    mutationFn: async () => {
      const fullShippingAddress = formatShippingAddress({
        address: streetAddress,
        lga: shippingLga,
        state: shippingState,
        zipCode: shippingZipCode,
        country: shippingCountry,
      })

      const payload = {
        items: items.map((item) => ({
          productId: item.productId || item.id,
          ...(item.variantId ? { variantId: item.variantId } : {}),
          ...(item.color ? { selectedColor: item.color } : {}),
          ...(item.size ? { selectedSize: item.size } : {}),
          quantity: item.quantity,
        })),
        shippingAddress: fullShippingAddress,
        shippingCountry: shippingCountry.trim() || DEFAULT_COUNTRY,
        shippingState: shippingState.trim(),
        shippingLga: shippingLga.trim(),
        ...(shippingZipCode.trim() ? { shippingZipCode: shippingZipCode.trim() } : {}),
        ...(note.trim() ? { noteToSeller: note.trim() } : {}),
        paymentMethod,
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Something went wrong')
      if (!data.order?.id) throw new Error('Invalid order response')
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      setPlacedOrderId(data.order.id)

      if (!data.authorization_url) {
        clearCart()
        toast.success('Order placed successfully')
        router.push('/account?tab=orders')
        return
      }

      window.location.href = data.authorization_url
    },
    onError: (err: any) => {
      console.error(err)
      toast.error(err.message || 'Failed to place order')
    },
  })

  const isSubmitting = placeOrderMutation.isPending

  if (isAuthLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-[#111111]" size={40} />
      </div>
    )
  }

  const handlePlaceOrder = () => {
    if (!shippingCountry.trim()) {
      toast.error('Please select your delivery country')
      return
    }
    if (!shippingState.trim()) {
      toast.error(
        isNigeriaSelected
          ? 'Please select your delivery state'
          : 'Please enter your state, province, or region'
      )
      return
    }
    if (!shippingLga.trim()) {
      toast.error(
        isNigeriaSelected
          ? 'Please select your Local Government Area (LGA)'
          : 'Please enter your city or district'
      )
      return
    }
    if (!streetAddress.trim()) {
      toast.error('Street address is required')
      return
    }
    if (items.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    placeOrderMutation.mutate()
  }

  const qualifiedForFreeDelivery =
    isNigeriaSelected &&
    shippingConfig.freeDeliveryEnabled &&
    shippingConfig.freeDeliveryThreshold > 0 &&
    subtotal >= shippingConfig.freeDeliveryThreshold

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Checkout Form */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-6">
          <h2 className="text-xl font-black uppercase text-[#111111]">Order details</h2>

          <div className="space-y-4">
            {/* Country Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Country / Region <span className="text-red-500">*</span>
              </label>
              <select
                value={shippingCountry}
                onChange={(e) => {
                  const nextCountry = e.target.value
                  const prevIsNg = isNigeria(shippingCountry)
                  const nextIsNg = isNigeria(nextCountry)
                  setShippingCountry(nextCountry)
                  if (prevIsNg !== nextIsNg) {
                    setShippingState('')
                    setShippingLga('')
                  } else if (nextIsNg && !NIGERIA_STATES.includes(shippingState)) {
                    setShippingState('')
                    setShippingLga('')
                  }
                }}
                className="w-full p-2.5 border border-gray-300 rounded-lg text-xs bg-white focus:border-[#042972] outline-none"
              >
                {COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
              {!isNigeriaSelected && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#042972] font-semibold">
                  <Globe size={13} className="shrink-0" />
                  <span>
                    International delivery to <strong>{shippingCountry}</strong>
                    {shippingConfig.internationalDeliveryFee > 0
                      ? ` — Flat international fee: ${formatCurrency(shippingConfig.internationalDeliveryFee)}`
                      : ''}
                  </span>
                </p>
              )}
            </div>

            {/* State/Province, LGA/City & Zip/Postal Code */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {isNigeriaSelected ? (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                      State <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={shippingState}
                      onChange={(e) => {
                        const nextState = e.target.value
                        setShippingState(nextState)
                        if (!getLgasForState(nextState).includes(shippingLga)) {
                          setShippingLga('')
                        }
                      }}
                      className="w-full p-2.5 border border-gray-300 rounded-lg text-xs bg-white focus:border-[#042972] outline-none"
                    >
                      <option value="">Select State</option>
                      {NIGERIA_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                      LGA <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={shippingLga}
                      onChange={(e) => setShippingLga(e.target.value)}
                      disabled={!shippingState}
                      className="w-full p-2.5 border border-gray-300 rounded-lg text-xs bg-white focus:border-[#042972] outline-none disabled:bg-gray-100 disabled:text-gray-400"
                    >
                      <option value="">
                        {shippingState ? 'Select LGA' : 'Select State first'}
                      </option>
                      {availableLgas.map((lga) => (
                        <option key={lga} value={lga}>
                          {lga}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                      State / Province <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={shippingState}
                      onChange={(e) => setShippingState(e.target.value)}
                      placeholder="e.g. England, Texas, Ontario"
                      className="w-full p-2.5 border border-gray-300 rounded-lg text-xs focus:border-[#042972] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                      City / District <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={shippingLga}
                      onChange={(e) => setShippingLga(e.target.value)}
                      placeholder="e.g. London, Houston, Toronto"
                      className="w-full p-2.5 border border-gray-300 rounded-lg text-xs focus:border-[#042972] outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  {isNigeriaSelected ? 'Zip / Postal Code' : 'Postal / Zip Code'}
                </label>
                <input
                  type="text"
                  value={shippingZipCode}
                  onChange={(e) => setShippingZipCode(e.target.value)}
                  placeholder={isNigeriaSelected ? 'e.g. 100001' : 'e.g. SW1A 1AA or 10001'}
                  className="w-full p-2.5 border border-gray-300 rounded-lg text-xs focus:border-[#042972] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Street Address &amp; Landmark <span className="text-red-500">*</span>
              </label>
              <textarea
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="House number, street name, estate, or nearest landmark"
                className="w-full h-24 p-3 border border-gray-300 rounded-lg text-xs focus:border-[#042972] outline-none resize-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                Note to seller (Optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => {
                  setNote(e.target.value)
                  setOrderNote(e.target.value)
                }}
                placeholder="Any special instructions for delivery?"
                className="w-full h-24 p-3 border border-gray-300 rounded-lg text-xs focus:border-[#042972] outline-none resize-none transition-all"
              />
            </div>

            {/* Gateway Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                Payment method
              </label>
              <div className="flex flex-col gap-3">
                {GATEWAY_OPTIONS.map((gw) => (
                  <button
                    key={gw.value}
                    type="button"
                    onClick={() => setPaymentMethod(gw.value)}
                    className={`flex items-center gap-3 p-4 rounded-lg border transition-all text-left cursor-pointer ${
                      paymentMethod === gw.value
                        ? 'border-[#042972] bg-gray-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        paymentMethod === gw.value
                          ? 'border-[#042972] bg-[#042972]'
                          : 'border-gray-300'
                      }`}
                    >
                      {paymentMethod === gw.value && (
                        <div className="w-1.5 h-1.5 rounded-full bg-[#f6c947]" />
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="text-xs font-black uppercase text-[#111111]">{gw.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{gw.description}</p>
                    </div>

                    {gw.isDefault && (
                      <span className="text-[10px] bg-green-100 text-green-800 px-2 py-0.5 rounded-lg font-black uppercase">
                        Default
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Order Summary */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-6 h-fit">
          <h2 className="text-base font-black uppercase text-[#111111]">
            Order Summary ({items.length})
          </h2>

          <div className="max-h-80 overflow-y-auto pr-2">
            {items.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-6">Your cart is empty</p>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 border-b border-gray-100 pb-4 mb-4 last:mb-0 last:border-0 last:pb-0"
                >
                  <div className="w-16 h-16 relative border border-gray-200 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                    <Image src={item.primaryImage} alt={item.title} fill className="object-cover" />
                  </div>
                  <div className="text-xs flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-bold text-[#111111] line-clamp-1">{item.title}</p>
                      <p className="text-gray-400 text-[10px] mt-0.5">{item.businessName}</p>
                      {(item.color || item.size) && (
                        <div className="flex items-center gap-1.5 flex-wrap mt-1">
                          {item.color && (
                            <span className="inline-flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 text-[9px] font-bold text-gray-700 border border-gray-200 rounded">
                              {item.colorHex && (
                                <span
                                  className="w-2 h-2 rounded-full border border-gray-400 shrink-0"
                                  style={{ backgroundColor: item.colorHex }}
                                />
                              )}
                              {item.color}
                            </span>
                          )}
                          {item.size && (
                            <span className="bg-gray-100 px-1.5 py-0.5 text-[9px] font-mono font-bold text-gray-700 border border-gray-200 rounded">
                              Size: {item.size}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <p className="font-black text-[#111111]">
                        {item.quantity} × {formatCurrency(item.price)}
                      </p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-700 text-xs font-bold uppercase cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3 text-xs bg-gray-50 p-4 rounded-lg border border-gray-100">
            <div className="flex justify-between">
              <span className="text-gray-600 font-medium">Subtotal</span>
              <span className="font-bold text-[#111111]">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium flex items-center gap-1.5">
                <Truck size={13} className="text-[#042972]" />
                Delivery Fee
                {!isNigeriaSelected && (
                  <span className="text-[10px] font-bold text-[#042972] uppercase">(International)</span>
                )}
              </span>
              {qualifiedForFreeDelivery ? (
                <span className="text-emerald-700 font-black uppercase">Free</span>
              ) : deliveryFee > 0 ? (
                <span className="font-bold text-[#111111]">{formatCurrency(deliveryFee)}</span>
              ) : (
                <span className="text-gray-500 font-bold">{formatCurrency(0)}</span>
              )}
            </div>
            {shippingConfig.deliveryEstimateText && (
              <p className="text-[11px] text-gray-500">
                Estimated delivery: <strong className="text-[#111111]">{shippingConfig.deliveryEstimateText}</strong>
              </p>
            )}
            <div className="flex justify-between font-black text-sm border-t border-gray-200 pt-3 mt-3">
              <span className="uppercase text-[#111111]">Total</span>
              <span className="text-[#111111]">{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={items.length === 0 || isSubmitting}
            className="w-full bg-[#042972] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] py-3.5 rounded-lg font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                PROCESSING...
              </>
            ) : (
              `PAY ${formatCurrency(grandTotal)} WITH ${paymentMethod.toUpperCase()}`
            )}
          </button>
        </div>
      </div>

      {reference && <PaymentVerificationModal gateway={gatewayParam} />}
    </div>
  )
}
