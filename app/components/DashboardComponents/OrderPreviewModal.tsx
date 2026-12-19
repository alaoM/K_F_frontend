'use client'

import { X, Calendar, MapPin, Truck, Printer, Loader2, StickyNote } from 'lucide-react'
import Image from 'next/image'
import { formatCurrency } from '@/helpers/functions'

interface Props {
    orderItem: any
    onClose: () => void
    canShip?: boolean
    onShip?: (orderItemId: string) => void
    isShipping?: boolean
}

const statusStyles = (status: string) => {
    switch (status) {
        case 'pending':
            return 'bg-amber-100 text-amber-800 border border-amber-300 font-black'
        case 'shipped':
            return 'bg-blue-100 text-blue-800 border border-blue-300 font-black'
        case 'delivered':
            return 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-black'
        default:
            return 'bg-gray-100 text-gray-700 border border-gray-300 font-black'
    }
}

const paymentStyles = (status: string) => {
    if (status === 'released') return 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-black'
    if (status === 'refunded') return 'bg-rose-100 text-rose-800 border border-rose-300 font-black'
    return 'bg-amber-100 text-amber-800 border border-amber-300 font-black'
}

export function printOrderInvoice(orderItem: any) {
    if (!orderItem || typeof window === 'undefined') return
    const { order } = orderItem
    const itemTotal = Number(orderItem.priceAtPurchase) * Number(orderItem.quantity || 1)
    const variantParts = [
        orderItem.variantSnapshotColor ? `Color: ${orderItem.variantSnapshotColor}` : '',
        orderItem.variantSnapshotSize ? `Size: ${orderItem.variantSnapshotSize}` : '',
        orderItem.variantSnapshotSku ? `SKU: ${orderItem.variantSnapshotSku}` : '',
    ].filter(Boolean).join(' · ')

    const escapeHtml = (str: string) =>
        String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice #${escapeHtml(order?.id?.slice(0, 8) || '')}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 32px; color: #111; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #111; padding-bottom: 16px; margin-bottom: 24px; }
    .title { font-size: 22px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; }
    .meta { font-size: 12px; color: #555; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 10px 12px; text-align: left; font-size: 13px; }
    th { background: #f5f5f5; text-transform: uppercase; font-size: 11px; }
    .total { text-align: right; font-size: 16px; font-weight: 900; margin-top: 20px; }
    .box { background: #fafafa; border: 1px solid #e5e5e5; padding: 12px; margin-bottom: 16px; font-size: 13px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="title">Order Invoice</div>
      <div class="meta">Order #${escapeHtml(order?.id || '')}</div>
    </div>
    <div class="meta" style="text-align:right">
      <div><strong>Date:</strong> ${new Date(order?.createdAt || Date.now()).toLocaleString()}</div>
      <div><strong>Fulfillment:</strong> ${escapeHtml(orderItem.fulfillmentStatus || 'pending')}</div>
      <div><strong>Payment:</strong> ${escapeHtml(order?.paymentStatus || 'unpaid')}</div>
    </div>
  </div>
  <div class="box">
    <div><strong>Customer:</strong> ${escapeHtml(order?.buyer?.fullName || 'Anonymous')}</div>
    <div><strong>Email:</strong> ${escapeHtml(order?.buyer?.email || '—')}</div>
    <div><strong>Phone:</strong> ${escapeHtml(order?.buyer?.phoneNumber || '—')}</div>
    <div><strong>Shipping Address:</strong> ${escapeHtml(order?.shippingAddress || '—')}</div>
    ${order?.noteToSeller ? `<div><strong>Note:</strong> ${escapeHtml(order.noteToSeller)}</div>` : ''}
  </div>
  <table>
    <thead>
      <tr>
        <th>Item</th>
        <th>Qty</th>
        <th>Unit Price</th>
        <th>Subtotal</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <strong>${escapeHtml(orderItem.productSnapshotTitle || 'Product')}</strong>
          ${variantParts ? `<div style="font-size:11px;color:#666;margin-top:4px;">${escapeHtml(variantParts)}</div>` : ''}
        </td>
        <td>${Number(orderItem.quantity || 1)}</td>
        <td>${escapeHtml(formatCurrency(Number(orderItem.priceAtPurchase || 0)))}</td>
        <td>${escapeHtml(formatCurrency(itemTotal))}</td>
      </tr>
    </tbody>
  </table>
  <div class="total">Item Subtotal: ${escapeHtml(formatCurrency(itemTotal))} &nbsp;|&nbsp; Order Total: ${escapeHtml(formatCurrency(Number(order?.totalAmount || itemTotal)))}</div>
</body>
</html>`

    const win = window.open('', '_blank', 'width=800,height=900')
    if (!win) return
    win.document.write(html)
    win.document.close()
    win.focus()
    win.print()
}

export default function OrderPreviewModal({
    orderItem,
    onClose,
    canShip = false,
    onShip,
    isShipping = false,
}: Props) {
    if (!orderItem) return null

    const { order } = orderItem
    const total = Number(orderItem.priceAtPurchase) * orderItem.quantity
    const showShipButton =
        canShip &&
        onShip &&
        orderItem.fulfillmentStatus === 'pending' &&
        order?.paymentStatus === 'escrow_held'

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">

            <div className="bg-white w-full max-w-2xl rounded-lg shadow-2xl overflow-hidden border-2 border-[#111111]">

                {/* HEADER */}
                <div className="flex items-center justify-between p-5 border-b">
                    <h2 className="font-bold text-lg text-[#111111] uppercase tracking-wide">
                        Order #{order?.id?.slice(0, 8)}
                    </h2>

                    <button onClick={onClose} className="p-1 text-gray-500 hover:text-black cursor-pointer">
                        <X />
                    </button>
                </div>

                {/* BODY */}
                <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">

                    {/* BUYER INFO */}
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 relative border border-gray-200">
                            <Image
                                src={order?.buyer?.userAvatar || '/placeholder.png'}
                                alt="avatar"
                                fill
                                className="object-cover"
                            />
                        </div>

                        <div>
                            <p className="font-semibold text-[#111111]">{order?.buyer?.fullName || 'Anonymous'}</p>
                            <p className="text-xs text-gray-500">{order?.buyer?.email}</p>
                            <p className="text-xs text-gray-500">{order?.buyer?.phoneNumber}</p>
                        </div>
                    </div>

                    {/* SHIPPING */}
                    <div className="flex items-start gap-3 text-xs text-gray-600">
                        <MapPin size={16} className="shrink-0 mt-0.5" />
                        <span>{order?.shippingAddress || 'No shipping address provided'}</span>
                    </div>

                    {order?.noteToSeller && (
                        <div className="flex items-start gap-3 text-xs text-amber-900 bg-amber-50 border border-amber-200 p-3">
                            <StickyNote size={16} className="shrink-0 mt-0.5 text-amber-700" />
                            <div>
                                <span className="font-black uppercase text-[10px] tracking-wider block">Buyer Note</span>
                                <span>{order.noteToSeller}</span>
                            </div>
                        </div>
                    )}

                    {/* DATE */}
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar size={16} />
                        {new Date(order?.createdAt || Date.now()).toLocaleString()}
                    </div>

                    {/* PRODUCT */}
                    <div className="border border-gray-200 rounded-lg p-4 flex gap-4">

                        <div className="w-24 h-24 relative rounded-lg overflow-hidden border border-gray-200 shrink-0">
                            <Image
                                src={orderItem.productSnapshotImage || '/placeholder.png'}
                                alt={orderItem.productSnapshotTitle || 'Product'}
                                fill
                                className="object-cover"
                            />
                        </div>

                        <div className="flex-1">
                            <h3 className="font-semibold text-sm text-[#111111]">
                                {orderItem.productSnapshotTitle}
                            </h3>

                            {(orderItem.variantSnapshotColor || orderItem.variantSnapshotSize || orderItem.variantSnapshotSku) && (
                                <div className="flex flex-wrap gap-1.5 mt-1.5">
                                    {orderItem.variantSnapshotColor && (
                                        <span className="bg-gray-100 border border-gray-200 px-2 py-0.5 text-[10px] font-bold uppercase text-gray-700">
                                            Color: {orderItem.variantSnapshotColor}
                                        </span>
                                    )}
                                    {orderItem.variantSnapshotSize && (
                                        <span className="bg-gray-100 border border-gray-200 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-gray-700">
                                            Size: {orderItem.variantSnapshotSize}
                                        </span>
                                    )}
                                    {orderItem.variantSnapshotSku && (
                                        <span className="bg-gray-100 border border-gray-200 px-2 py-0.5 text-[10px] font-mono text-gray-500">
                                            SKU: {orderItem.variantSnapshotSku}
                                        </span>
                                    )}
                                </div>
                            )}

                            <p className="text-xs text-gray-500 mt-1.5">
                                Quantity: {orderItem.quantity}
                            </p>

                            <p className="text-[#111111] font-bold mt-2 text-sm">
                                {formatCurrency(total)}
                            </p>
                        </div>
                    </div>

                    {/* STATUS */}
                    <div className="flex flex-wrap gap-2">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${statusStyles(orderItem.fulfillmentStatus)}`}>
                            Fulfillment: {orderItem.fulfillmentStatus}
                        </span>

                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${paymentStyles(order?.paymentStatus)}`}>
                            Payment: {order?.paymentStatus?.replace(/_/g, ' ')}
                        </span>

                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700">
                            Order: {order?.status}
                        </span>
                    </div>

                    {/* TOTAL */}
                    <div className="border-t pt-4 flex justify-between font-bold text-base">
                        <span>Total Order Amount</span>
                        <span className="text-[#111111]">
                            {formatCurrency(Number(order?.totalAmount || total))}
                        </span>
                    </div>

                </div>

                {/* FOOTER */}
                <div className="p-4 border-t flex flex-wrap justify-end gap-3">

                    <button
                        onClick={onClose}
                        className="px-5 py-2.5 border border-gray-300 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-gray-50 cursor-pointer"
                    >
                        Close
                    </button>

                    {showShipButton && (
                        <button
                            onClick={() => onShip(orderItem.id)}
                            disabled={isShipping}
                            className="px-6 py-2.5 bg-emerald-600 text-white hover:bg-emerald-700 font-black uppercase text-xs tracking-widest rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                        >
                            {isShipping ? <Loader2 size={14} className="animate-spin" /> : <Truck size={14} />}
                            Mark as Shipped
                        </button>
                    )}

                    <button
                        onClick={() => printOrderInvoice(orderItem)}
                        className="px-6 py-2.5 bg-[#111111] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] font-black uppercase text-xs tracking-widest rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-2"
                    >
                        <Printer size={14} />
                        Print Invoice
                    </button>

                </div>

            </div>
        </div>
    )
}
