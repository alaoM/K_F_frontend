'use client'

export const dynamic = 'force-dynamic'

import React, { useState } from 'react'
import {
  Eye,
  Printer,
  Search,
  Filter,
  Download,
  Calendar,
  Truck,
  Loader2,
} from 'lucide-react'
import Image from 'next/image'
import { formatCurrency } from '@/helpers/functions'
import OrderPreviewModal, { printOrderInvoice } from '@/app/components/DashboardComponents/OrderPreviewModal'
import ConfirmModal from '@/app/components/ConfirmModal'
import { useApi } from '@/hooks/useApi'
import { toast } from 'react-toastify'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'

const getStatusStyles = (status: string) => {
  switch (status) {
    case 'shipped':
      return 'bg-blue-100 text-blue-800 border border-blue-300 font-black'
    case 'pending':
      return 'bg-amber-100 text-amber-800 border border-amber-300 font-black'
    case 'delivered':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-black'
    default:
      return 'bg-gray-100 text-gray-700 border border-gray-300 font-black'
  }
}

const getPaymentStyles = (status: string) => {
  if (status === 'released') return 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-black'
  if (status === 'refunded') return 'bg-rose-100 text-rose-800 border border-rose-300 font-black'
  return 'bg-amber-100 text-amber-800 border border-amber-300 font-black'
}

export default function OrderList() {
  const fetcher = useApi()
  const queryClient = useQueryClient()
  const [previewOrder, setPreviewOrder] = useState<any>(null)
  const [shipConfirmId, setShipConfirmId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)

  const { data: sales = [], isLoading: loading } = useQuery({
    queryKey: queryKeys.orders.seller(),
    queryFn: async () => {
      const res = await fetcher('/api/sellers/sales')
      return (Array.isArray(res) ? res : res?.data || []) as any[]
    },
    staleTime: 30 * 1000,
  })

  const shipMutation = useMutation({
    mutationFn: async (orderItemId: string) => {
      const res = await fetcher(`/api/sellers/sales/${orderItemId}/ship`, {
        method: 'PATCH',
      })
      if (res?.success === false) {
        throw new Error(res.message || 'Failed to mark order as shipped')
      }
      return res
    },
    onSuccess: (_, orderItemId) => {
      toast.success('Order marked as shipped! Buyer has been notified.')
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      if (previewOrder?.id === orderItemId) {
        setPreviewOrder((prev: any) => (prev ? { ...prev, fulfillmentStatus: 'shipped' } : null))
      }
      setShipConfirmId(null)
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Could not mark item as shipped')
      setShipConfirmId(null)
    },
  })

  const filteredSales = sales.filter((sale) => {
    const matchesStatus =
      statusFilter === 'all' ||
      (sale.fulfillmentStatus || '').toLowerCase() === statusFilter

    const matchesPayment =
      paymentFilter === 'all' ||
      (sale.order?.paymentStatus || '').toLowerCase() === paymentFilter

    if (!matchesStatus || !matchesPayment) return false
    if (!search) return true

    const q = search.toLowerCase()
    return (
      sale.productSnapshotTitle?.toLowerCase().includes(q) ||
      sale.order?.buyer?.fullName?.toLowerCase().includes(q) ||
      sale.order?.id?.toLowerCase().includes(q)
    )
  })

  const handleExportCsv = () => {
    if (filteredSales.length === 0) {
      toast.info('No orders to export')
      return
    }
    const headers = ['Order ID', 'Product', 'Variant', 'Qty', 'Customer', 'Date', 'Amount (NGN)', 'Fulfillment', 'Payment']
    const rows = filteredSales.map((sale) => {
      const variant = [sale.variantSnapshotColor, sale.variantSnapshotSize].filter(Boolean).join(' / ')
      const total = Number(sale.quantity) * Number(sale.priceAtPurchase)
      return [
        sale.order?.id || '',
        sale.productSnapshotTitle || '',
        variant,
        sale.quantity,
        sale.order?.buyer?.fullName || 'Anonymous',
        new Date(sale.order?.createdAt || Date.now()).toISOString(),
        total.toFixed(2),
        sale.fulfillmentStatus || '',
        sale.order?.paymentStatus || '',
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    })

    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `seller-orders-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111111]">Orders</h1>
          <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold mt-1">
            Track, ship, and manage incoming customer orders
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="flex items-center gap-2 border-2 border-[#111111] bg-white text-[#111111] px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-[#042972] hover:text-white transition-all cursor-pointer"
        >
          <Download size={15} />
          Export Orders
        </button>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col md:flex-row gap-3 bg-white p-4 rounded-lg border border-gray-300 shadow-sm">
        <div className="relative flex-1">
          <input
            placeholder="Search orders by product, customer, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold outline-none focus:border-[#111111] bg-white"
          />
          <Search size={15} className="absolute left-3 top-2.5 text-gray-400" />
        </div>

        <button
          type="button"
          onClick={() => setShowAdvancedFilters((prev) => !prev)}
          className={`flex items-center gap-2 border px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
            showAdvancedFilters || paymentFilter !== 'all'
              ? 'border-[#111111] bg-[#042972] text-[#f6c947]'
              : 'border-gray-300 text-gray-700 bg-gray-50 hover:bg-gray-100'
          }`}
        >
          <Filter size={15} />
          Payment Filter
        </button>

        {showAdvancedFilters && (
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="border border-gray-300 px-3 py-2 rounded-lg text-xs font-black uppercase tracking-wider text-gray-700 bg-white outline-none focus:border-[#111111]"
          >
            <option value="all">All Payments</option>
            <option value="unpaid">Unpaid</option>
            <option value="escrow_held">Escrow Held</option>
            <option value="released">Released</option>
            <option value="refunded">Refunded</option>
          </select>
        )}

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 px-3 py-2 rounded-lg text-xs font-black uppercase tracking-wider text-gray-700 bg-white outline-none focus:border-[#111111]"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
        </select>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-lg border border-gray-300 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead className="bg-gray-100 text-[#111111] font-black uppercase text-[11px] tracking-wider border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-3.5 text-left">Product</th>
                <th className="px-6 py-3.5 text-left">Customer</th>
                <th className="px-6 py-3.5 text-center">Date</th>
                <th className="px-6 py-3.5 text-center">Amount</th>
                <th className="px-6 py-3.5 text-center">Status</th>
                <th className="px-6 py-3.5 text-center">Payment</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 text-xs font-bold uppercase tracking-wider">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 text-xs font-bold uppercase tracking-wider">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => {
                  const total = sale.quantity * Number(sale.priceAtPurchase)
                  const canShipItem =
                    sale.fulfillmentStatus === 'pending' &&
                    sale.order?.paymentStatus === 'escrow_held'

                  return (
                    <tr key={sale.id} className="hover:bg-gray-50/80 transition-colors">
                      {/* PRODUCT */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 relative rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
                            <Image
                              src={sale.productSnapshotImage || '/placeholder.png'}
                              alt={sale.productSnapshotTitle || 'Product'}
                              fill
                              className="object-cover"
                            />
                          </div>

                          <div>
                            <p className="font-bold text-sm text-[#111111] line-clamp-1">
                              {sale.productSnapshotTitle}
                            </p>
                            <p className="text-xs text-gray-500 font-semibold">
                              Qty: {sale.quantity}
                              {sale.variantSnapshotColor ? ` · ${sale.variantSnapshotColor}` : ''}
                              {sale.variantSnapshotSize ? ` · ${sale.variantSnapshotSize}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CUSTOMER */}
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-[#042972] text-[#f6c947] flex items-center justify-center text-xs font-black">
                            {sale.order?.buyer?.fullName?.charAt(0) || 'U'}
                          </div>
                          <span className="text-xs font-bold text-[#111111]">
                            {sale.order?.buyer?.fullName || 'Anonymous'}
                          </span>
                        </div>
                      </td>

                      {/* DATE */}
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-600">
                          <Calendar size={13} />
                          {new Date(sale.order?.createdAt || Date.now()).toLocaleDateString()}
                        </div>
                      </td>

                      {/* AMOUNT */}
                      <td className="px-6 py-4 text-center font-black text-sm text-[#111111]">
                        {formatCurrency(total)}
                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider ${getStatusStyles(
                            sale.fulfillmentStatus
                          )}`}
                        >
                          {sale.fulfillmentStatus}
                        </span>
                      </td>

                      {/* PAYMENT */}
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider ${getPaymentStyles(
                            sale.order?.paymentStatus
                          )}`}
                        >
                          {sale.order?.paymentStatus?.replace(/_/g, ' ')}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          {canShipItem && (
                            <button
                              onClick={() => setShipConfirmId(sale.id)}
                              disabled={shipMutation.isPending && shipMutation.variables === sale.id}
                              title="Mark as Shipped"
                              className="px-2.5 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-700 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              {shipMutation.isPending && shipMutation.variables === sale.id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Truck size={12} />
                              )}
                              <span>Ship</span>
                            </button>
                          )}
                          <button
                            onClick={() => setPreviewOrder(sale)}
                            title="Preview Order"
                            className="p-2 text-slate-700 hover:text-white bg-white hover:bg-[#042972] border border-gray-300 rounded-lg transition-all duration-150 shadow-sm cursor-pointer"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            onClick={() => printOrderInvoice(sale)}
                            title="Print invoice"
                            className="p-2 text-slate-700 hover:text-white bg-white hover:bg-[#042972] border border-gray-300 rounded-lg transition-all duration-150 shadow-sm cursor-pointer"
                          >
                            <Printer size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {previewOrder && (
        <OrderPreviewModal
          orderItem={previewOrder}
          onClose={() => setPreviewOrder(null)}
          canShip={true}
          onShip={(id) => setShipConfirmId(id)}
          isShipping={shipMutation.isPending && shipMutation.variables === previewOrder.id}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(shipConfirmId)}
        onClose={() => setShipConfirmId(null)}
        onConfirm={() => {
          if (shipConfirmId) shipMutation.mutate(shipConfirmId)
        }}
        title="Confirm Item Shipment"
        message="Mark this order item as shipped? The buyer will be notified via email and can confirm delivery once received."
        confirmText="Mark as Shipped"
        variant="info"
        isLoading={shipMutation.isPending}
      />
    </div>
  )
}
