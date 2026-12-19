'use client'

import React, { useState } from 'react'
import { AlertCircle, ArrowRight, ShieldAlert } from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { formatCurrency } from '@/helpers/functions'
import DisputeDetails from '@/app/components/AdminComponents/DisputeDetails'
import { ApiDispute } from '@/app/(site)/(marketplace)/disputes/page'

const STATUS_STYLE: Record<string, string> = {
  open: 'bg-amber-50 text-amber-800 border-amber-300',
  awaiting_response: 'bg-blue-50 text-blue-800 border-blue-300',
  escalated: 'bg-rose-50 text-rose-800 border-rose-300',
  resolved_released: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  resolved_refunded: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  closed: 'bg-gray-100 text-gray-600 border-gray-300',
}

const PRIORITY_STYLE: Record<string, string> = {
  high: 'text-rose-600',
  medium: 'text-amber-600',
  low: 'text-blue-600',
}

export default function Disputes() {
  const fetcher = useApi()
  const [selectedDispute, setSelectedDispute] = useState<ApiDispute | null>(null)

  const { data: disputes = [], isLoading, refetch } = useQuery({
    queryKey: queryKeys.disputes.list(),
    queryFn: async () => {
      const res = await fetcher('/api/admin/disputes')
      return (res?.data || []) as ApiDispute[]
    },
    staleTime: 30 * 1000,
  })

  if (selectedDispute) {
    return (
      <DisputeDetails
        dispute={selectedDispute}
        viewMode="buyer"
        onBack={() => setSelectedDispute(null)}
        onResolved={refetch}
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div>
          <h2 className="text-lg font-black uppercase tracking-tight text-[#111111]">
            My Disputes &amp; Support Cases
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Track open order disputes, respond to merchants, or escalate to platform support.
          </p>
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
          {disputes.length} case{disputes.length === 1 ? '' : 's'}
        </span>
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-xs font-bold uppercase tracking-wider text-gray-400">
          Loading your disputes...
        </div>
      ) : disputes.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-gray-200 bg-gray-50/50 space-y-2">
          <ShieldAlert size={28} className="mx-auto text-gray-300" />
          <p className="text-xs font-black uppercase tracking-wider text-gray-500">
            No disputes raised
          </p>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            If you have an issue with a paid order in escrow, you can open a dispute directly from your Orders tab.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200 text-[10px] font-black uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-3">Case / Order</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {disputes.map((d) => (
                <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-mono font-black text-[#111111]">#{d.id.slice(0, 8)}</p>
                    <p className="text-[10px] text-gray-400">
                      Order #{d.order?.id?.slice(0, 8)} ·{' '}
                      {new Date(d.createdAt).toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-gray-800 max-w-[220px] truncate">
                    {d.reason}
                  </td>
                  <td className="px-4 py-3.5 font-black text-[#111111]">
                    {formatCurrency(Number(d.order?.totalAmount || 0))}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1 font-bold uppercase text-[10px] ${PRIORITY_STYLE[d.priority?.toLowerCase()] || 'text-gray-500'}`}>
                      <AlertCircle size={12} />
                      {d.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex px-2 py-0.5 border text-[10px] font-black uppercase tracking-wider ${STATUS_STYLE[d.status] || 'bg-gray-100 text-gray-600 border-gray-300'}`}>
                      {d.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => setSelectedDispute(d)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#111111] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <span>View</span>
                      <ArrowRight size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
