'use client';

export const dynamic = 'force-dynamic';
import React, { useState } from 'react';
import { AlertCircle, Search, Filter, ArrowRight } from 'lucide-react';
import DisputeDetails from '@/app/components/AdminComponents/DisputeDetails';
import { useApi } from '@/hooks/useApi';
import { formatCurrency } from '@/helpers/functions';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import { getStatusColor } from '@/app/(dashboards)/dashboard/admin/disputes/page';
import { ApiDispute } from '@/app/(site)/(marketplace)/disputes/page';

export default function SellerDisputesPage() {
  const fetcher = useApi();
  const [selectedDispute, setSelectedDispute] = useState<ApiDispute | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: disputes = [], isLoading: loading, refetch: loadDisputes } = useQuery({
    queryKey: queryKeys.disputes.list(),
    queryFn: async () => {
      const res = await fetcher('/api/admin/disputes');
      return (res?.data || []) as ApiDispute[];
    },
    staleTime: 30 * 1000,
  });

  const filteredDisputes = disputes.filter((d) => {
    const matchesSearch =
      d.id.toLowerCase().includes(search.toLowerCase()) ||
      d.reason?.toLowerCase().includes(search.toLowerCase()) ||
      d.buyer?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      (d.order?.id && d.order.id.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (selectedDispute) {
    return (
      <DisputeDetails
        dispute={selectedDispute}
        viewMode="seller"
        onBack={() => setSelectedDispute(null)}
        onResolved={loadDisputes}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111111]">
            Store Disputes
          </h1>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">
            Respond to customer claims and provide shipment evidence ({disputes.length} Cases)
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg border-2 border-gray-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b-2 border-gray-200 flex flex-wrap items-center justify-between gap-4 bg-gray-50/50">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by dispute ID, buyer, order #..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-[#111111] bg-white outline-none focus:border-[#111111]"
            />
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>

          <div className="flex items-center gap-2 border border-gray-300 bg-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider text-[#111111]">
            <Filter size={13} className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent border-none outline-none font-black text-xs uppercase cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="awaiting_response">Awaiting Response</option>
              <option value="escalated">Escalated</option>
              <option value="resolved_released">Resolved (Released)</option>
              <option value="resolved_refunded">Resolved (Refunded)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-gray-200 text-[11px] uppercase tracking-wider text-gray-500 font-black bg-gray-50/50">
                <th className="px-6 py-4">Dispute ID</th>
                <th className="px-6 py-4">Buyer</th>
                <th className="px-6 py-4">Reason</th>
                <th className="px-6 py-4">Order Value</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 font-bold uppercase tracking-widest text-xs">
                    Loading dispute cases...
                  </td>
                </tr>
              ) : filteredDisputes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 font-bold uppercase tracking-wider text-xs">
                    No disputes found for your store.
                  </td>
                </tr>
              ) : (
                filteredDisputes.map((dispute) => (
                  <tr key={dispute.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-black text-[#111111] text-xs">
                        #{dispute.id.slice(0, 8)}
                      </span>
                      <p className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">
                        {new Date(dispute.createdAt).toLocaleDateString('en-NG', { month: 'short', day: 'numeric' })}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-[#111111]">
                      {dispute.buyer?.fullName || 'Anonymous'}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-[#111111] truncate max-w-[200px]">{dispute.reason}</p>
                      <p className="text-[10px] font-mono text-gray-400">
                        Order: #{dispute.order?.id?.slice(0, 8)}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs font-black text-[#111111]">
                      {formatCurrency(Number(dispute.order?.totalAmount || 0))}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-gray-700">
                        <AlertCircle size={12} />
                        {dispute.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 border text-[10px] font-black uppercase tracking-wider ${getStatusColor(dispute.status)}`}>
                        {dispute.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedDispute(dispute)}
                        className="px-3 py-1.5 bg-[#f6c947] text-[#111111] border border-[#f6c947] hover:bg-[#111111] hover:text-[#f6c947] hover:border-[#111111] rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Respond</span>
                        <ArrowRight size={12} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
