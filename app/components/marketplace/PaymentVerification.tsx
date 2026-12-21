'use client'

import { useEffect } from 'react'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { useCartStore } from '@/store/useCartStore'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'

type PaymentMethod = 'paystack' | 'flutterwave'

interface Props {
    gateway?: PaymentMethod
}

const PaymentVerificationModal = ({ gateway = 'paystack' }: Props) => {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const reference =
        searchParams.get('reference') ||
        searchParams.get('tx_ref') ||
        searchParams.get('transaction_id')

    const activeGateway: PaymentMethod =
        (searchParams.get('gateway') as PaymentMethod) ||
        (searchParams.get('tx_ref') ? 'flutterwave' : gateway)

    const statusParam = searchParams.get('status')
    const isCancelled = statusParam === 'cancelled'

    const { clearCart } = useCartStore()
    const queryClient = useQueryClient()

    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: ['payments', 'verify', reference, activeGateway],
        queryFn: async () => {
            if (isCancelled) {
                throw new Error('Payment was cancelled')
            }
            const query = new URLSearchParams({
                reference: reference || '',
                gateway: activeGateway,
            })
            const txRef = searchParams.get('tx_ref')
            const transactionId = searchParams.get('transaction_id')
            if (txRef) query.set('tx_ref', txRef)
            if (transactionId) query.set('transaction_id', transactionId)

            const res = await fetch(`/api/payments/verify?${query.toString()}`)
            const json = await res.json()
            if (!res.ok || !json.success) {
                throw new Error(json.message || 'Payment could not be verified')
            }
            return json
        },
        enabled: Boolean(reference) && !isCancelled,
        retry: 1,
    })

    const clearQueryParams = () => {
        const params = new URLSearchParams(searchParams.toString())
        params.delete('reference')
        params.delete('gateway')
        params.delete('tx_ref')
        params.delete('transaction_id')
        params.delete('status')
        const remaining = params.toString()
        router.replace(remaining ? `${pathname}?${remaining}` : pathname)
    }

    useEffect(() => {
        if (data?.success) {
            clearCart()
            queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
            const timer = setTimeout(() => {
                clearQueryParams()
            }, 3000)
            return () => clearTimeout(timer)
        }
    }, [data, clearCart, queryClient])

    if (!reference) return null

    const resolvedOrderId = data?.orderId ?? null
    const errorMessage =
        (error as Error)?.message || data?.message || 'Payment could not be verified'
    const isSuccess = Boolean(data?.success)
    const isFailed = Boolean(isCancelled || isError || (!isLoading && data && !data.success))

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-8 max-w-sm w-full text-center space-y-4 shadow-2xl border border-gray-200">
                {isLoading && (
                    <>
                        <Loader2 className="animate-spin mx-auto text-[#111111]" size={40} />
                        <h2 className="text-lg font-black uppercase text-[#111111]">
                            Verifying {activeGateway === 'flutterwave' ? 'Flutterwave' : 'Paystack'} Payment...
                        </h2>
                        <p className="text-xs text-gray-500">Please wait, do not close this window.</p>
                    </>
                )}

                {isSuccess && (
                    <>
                        <div className="w-16 h-16 bg-green-100 text-green-700 rounded-lg flex items-center justify-center mx-auto text-2xl font-black">
                            ✓
                        </div>
                        <h2 className="text-xl font-black uppercase text-[#111111]">Payment Successful!</h2>
                        <p className="text-xs text-gray-600">
                            {resolvedOrderId
                                ? `Order #${resolvedOrderId.slice(0, 8)} confirmed.`
                                : 'Your order has been confirmed.'}
                        </p>
                        <button
                            onClick={() => {
                                clearQueryParams()
                                router.push('/account?tab=orders')
                            }}
                            className="w-full bg-[#042972] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] transition-colors py-3 rounded-lg font-black uppercase tracking-widest text-xs mt-4"
                        >
                            View My Orders
                        </button>
                    </>
                )}

                {isFailed && (
                    <>
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-lg flex items-center justify-center mx-auto text-2xl font-black">
                            ✕
                        </div>
                        <h2 className="text-xl font-black uppercase text-[#111111]">
                            {isCancelled ? 'Payment Cancelled' : 'Verification Failed'}
                        </h2>
                        <p className="text-xs text-gray-500">{errorMessage}</p>
                        <div className="flex flex-col gap-2 mt-4">
                            {!isCancelled && (
                                <button
                                    onClick={() => refetch()}
                                    className="w-full border border-[#111111] text-[#111111] hover:bg-gray-100 py-3 rounded-lg font-black uppercase tracking-widest text-xs"
                                >
                                    Retry Verification
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    clearQueryParams()
                                    router.push('/account?tab=orders')
                                }}
                                className="w-full bg-red-600 text-white hover:bg-red-700 py-3 rounded-lg font-black uppercase tracking-widest text-xs"
                            >
                                Go to Orders
                            </button>
                            {isCancelled && (
                                <button
                                    onClick={() => clearQueryParams()}
                                    className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 rounded-lg font-black uppercase tracking-widest text-xs"
                                >
                                    Close
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default PaymentVerificationModal