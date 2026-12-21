'use client';

export const dynamic = 'force-dynamic';
import React, { useState } from 'react';
import { Wallet, Search, CheckCircle2, Clock, XCircle, Loader2, Building2 } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { formatCurrency } from '@/helpers/functions';
import { toast } from 'react-toastify';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ConfirmModal from '@/app/components/ConfirmModal';

interface WithdrawalItem {
  id: string;
  amount: number | string;
  status: 'pending' | 'processed' | 'failed';
  paymentMethod?: string;
  gatewayTransferCode?: string | null;
  createdAt: string;
  seller?: {
    id: string;
    businessName: string;
    storeSlug?: string;
  };
  bankAccount?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
}

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-300',
  processed: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  failed: 'bg-rose-50 text-rose-800 border-rose-300',
};

export default function AdminWithdrawalsPage() {
  const fetcher = useApi();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [approveTarget, setApproveTarget] = useState<WithdrawalItem | null>(null);

  const { data: withdrawals = [], isLoading } = useQuery({
    queryKey: ['admin', 'withdrawals', statusFilter],
    queryFn: async () => {
      const qs = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      const res = await fetcher(`/api/wallet/admin/withdrawals${qs}`);
      return (res?.data || []) as WithdrawalItem[];
    },
    staleTime: 20 * 1000,
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetcher(`/api/wallet/admin/withdrawals/${id}/approve`, {
        method: 'POST',
      });
      if (res?.success === false) {
        throw new Error(res.message || 'Payout failed');
      }
      return res;
    },
    onSuccess: () => {
      toast.success('Withdrawal approved and payout transfer initiated!');
      queryClient.invalidateQueries({ queryKey: ['admin', 'withdrawals'] });
      setApproveTarget(null);
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Failed to process withdrawal');
      queryClient.invalidateQueries({ queryKey: ['admin', 'withdrawals'] });
      setApproveTarget(null);
    },
  });

  const filtered = withdrawals.filter((w) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      w.id.toLowerCase().includes(q) ||
      w.seller?.businessName?.toLowerCase().includes(q) ||
      w.bankAccount?.accountName?.toLowerCase().includes(q) ||
      w.bankAccount?.accountNumber?.includes(q)
    );
  });

  const pendingTotal = withdrawals
    .filter((w) => w.status === 'pending')
    .reduce((sum, w) => sum + Number(w.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111111] flex items-center gap-2">
            <Wallet size={22} className="text-[#f6c947]" />
            <span>Merchant Payouts &amp; Withdrawals</span>
          </h1>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">
            Review seller withdrawal requests and trigger gateway bank transfers
          </p>
        </div>

        <div className="bg-[#042972] text-white px-5 py-3 border-2 border-[#111111] flex items-center gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block">
              Pending Queue Volume
            </span>
            <span className="text-lg font-black text-[#f6c947]">
              {formatCurrency(pendingTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-2 border-gray-200 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by store, account name, or ID..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-xs font-medium outline-none focus:border-[#111111]"
          />
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>

        <div className="flex gap-2 flex-wrap">
          {(['all', 'pending', 'processed', 'failed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 text-xs font-black uppercase tracking-wider border transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#042972] text-[#f6c947] border-[#111111]'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border-2 border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[820px]">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-50 text-[11px] font-black uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">Request ID</th>
                <th className="px-6 py-4">Merchant</th>
                <th className="px-6 py-4">Destination Bank</th>
                <th className="px-6 py-4">Gateway</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400 font-bold uppercase tracking-wider">
                    Loading withdrawal requests...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400 font-bold uppercase tracking-wider">
                    No withdrawal requests found.
                  </td>
                </tr>
              ) : (
                filtered.map((w) => (
                  <tr key={w.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-black text-[#111111]">#{w.id.slice(0, 8)}</span>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {new Date(w.createdAt).toLocaleString('en-NG', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </td>
                    <td className="px-6 py-4 font-bold text-[#111111]">
                      {w.seller?.businessName || 'Seller'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2">
                        <Building2 size={14} className="text-gray-400 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-bold text-[#111111]">{w.bankAccount?.bankName || '—'}</p>
                          <p className="font-mono text-[11px] text-gray-600">
                            {w.bankAccount?.accountNumber} · {w.bankAccount?.accountName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-gray-100 border border-gray-300 font-mono text-[10px] font-black uppercase text-gray-700">
                        {w.paymentMethod || 'paystack'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-sm text-[#111111]">
                      {formatCurrency(Number(w.amount || 0))}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 border text-[10px] font-black uppercase tracking-wider ${STATUS_BADGE[w.status] || 'bg-gray-100 text-gray-700 border-gray-300'}`}>
                        {w.status === 'pending' && <Clock size={11} />}
                        {w.status === 'processed' && <CheckCircle2 size={11} />}
                        {w.status === 'failed' && <XCircle size={11} />}
                        {w.status}
                      </span>
                      {w.gatewayTransferCode && (
                        <p className="text-[10px] font-mono text-gray-400 mt-0.5">
                          Ref: {w.gatewayTransferCode}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {w.status === 'pending' ? (
                        <button
                          onClick={() => setApproveTarget(w)}
                          disabled={approveMutation.isPending && approveMutation.variables === w.id}
                          className="px-3.5 py-1.5 bg-emerald-600 text-white hover:bg-[#042972] hover:text-[#f6c947] border border-emerald-700 text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {approveMutation.isPending && approveMutation.variables === w.id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <CheckCircle2 size={12} />
                          )}
                          <span>Approve &amp; Pay</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold uppercase text-gray-400">
                          Finalized
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        onConfirm={() => {
          if (approveTarget) approveMutation.mutate(approveTarget.id);
        }}
        title="Approve & Trigger Bank Transfer"
        message={
          approveTarget
            ? `Transfer ${formatCurrency(Number(approveTarget.amount))} to ${approveTarget.seller?.businessName} (${approveTarget.bankAccount?.bankName} - ${approveTarget.bankAccount?.accountNumber}) via ${(approveTarget.paymentMethod || 'paystack').toUpperCase()}?`
            : ''
        }
        confirmText="Trigger Payout Transfer"
        variant="warning"
        isLoading={approveMutation.isPending}
      />
    </div>
  );
}
