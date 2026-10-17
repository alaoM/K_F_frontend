'use client';

export const dynamic = 'force-dynamic';
import React, { useState } from 'react';
import { 
  MapPin, CheckCircle, XCircle, Loader2, Phone, Mail, Building, UserCheck, X, Eye, CreditCard, ShieldCheck, ShieldAlert, Store, ExternalLink
} from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { toast } from 'react-toastify';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import Image from 'next/image';

export default function VerificationQueuePage() {
  const fetcher = useApi();
  const queryClient = useQueryClient();
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Seller Details Modal State
  const [selectedSeller, setSelectedSeller] = useState<any | null>(null);

  // Reject Modal State
  const [rejectTarget, setRejectTarget] = useState<{ id: string; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // --- QUERY QUEUE ---
  const { data: queue = [], isLoading: loading, refetch: loadQueue } = useQuery({
    queryKey: queryKeys.users.verifyQueue(),
    queryFn: async () => {
      const res = await fetcher('/api/admin/verify/verify-queue');
      return (res?.data || []) as any[];
    },
    staleTime: 30 * 1000,
  });

  // --- APPROVE MUTATION ---
  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      return await fetcher(`/api/admin/verify/${id}`, { method: 'PATCH' });
    },
    onSuccess: (_, id) => {
      toast.success("Seller approved & verified successfully!");
      if (selectedSeller?.id === id) {
        setSelectedSeller(null);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.users.verifyQueue() });
      queryClient.invalidateQueries({ queryKey: queryKeys.shops.all });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to approve seller");
    },
    onSettled: () => {
      setProcessingId(null);
    },
  });

  const approveLoading = approveMutation.isPending;

  const handleApprove = (id: string) => {
    setProcessingId(id);
    approveMutation.mutate(id);
  };

  // --- REJECT MUTATION ---
  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      return await fetcher(`/api/admin/verify/${id}/reject`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
    },
    onSuccess: (_, { id }) => {
      toast.warn("Seller application rejected and notified.");
      if (selectedSeller?.id === id) {
        setSelectedSeller(null);
      }
      setRejectTarget(null);
      setRejectReason('');
      queryClient.invalidateQueries({ queryKey: queryKeys.users.verifyQueue() });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to reject seller");
    },
    onSettled: () => {
      setProcessingId(null);
    },
  });

  const rejectLoading = rejectMutation.isPending;

  const handleRejectSubmit = () => {
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      toast.warning("Please provide a reason for rejection");
      return;
    }

    setProcessingId(rejectTarget.id);
    rejectMutation.mutate({
      id: rejectTarget.id,
      reason: rejectReason.trim(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111111]">
            Seller Verification Queue
          </h1>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">
            Review and approve pending seller onboarding applications ({queue.length} Pending)
          </p>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-none border-2 border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-gray-200 text-[11px] uppercase tracking-wider text-gray-500 font-black bg-gray-50/50">
                <th className="px-6 py-4">Seller Account</th>
                <th className="px-6 py-4">Contact Details</th>
                <th className="px-6 py-4">Store Location</th>
                <th className="px-6 py-4">Business / Trade Name</th>
                <th className="px-6 py-4">Application Date</th>
                <th className="px-6 py-4 text-right">Verification Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {loading && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 font-bold uppercase tracking-widest text-xs">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-[#111111] border-t-transparent rounded-full animate-spin" />
                      Loading queue...
                    </div>
                  </td>
                </tr>
              )}

              {!loading && queue.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 font-bold uppercase tracking-wider text-xs">
                    No pending seller verification requests.
                  </td>
                </tr>
              )}

              {!loading && queue.map((user) => {
                const initials = user.fullName
                  ?.split(' ')
                  .filter(Boolean)
                  .map((n: string) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase() || 'S';

                const isCurrentProcessing = processingId === user.id;
                const profile = user.sellerProfile;

                return (
                  <tr key={user.id} className="hover:bg-gray-50/80 transition-colors group">
                    {/* USER */}
                    <td className="px-6 py-4">
                      <div 
                        className="flex items-center gap-3.5 cursor-pointer"
                        onClick={() => setSelectedSeller(user)}
                      >
                        {user.userAvatar || profile?.logoUrl ? (
                          <div className="w-10 h-10 rounded-none overflow-hidden border border-[#111111] shrink-0 relative">
                            <Image
                              src={profile?.logoUrl || user.userAvatar}
                              alt={user.fullName || 'Seller'}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-none bg-[#111111] text-[#f6c947] border border-[#111111] flex items-center justify-center font-black text-xs shrink-0 tracking-wider">
                            {initials}
                          </div>
                        )}
                        <div>
                          <p className="font-black text-[#111111] text-xs uppercase tracking-tight group-hover:text-[#f6c947] transition-colors">
                            {user.fullName || 'Unnamed Seller'}
                          </p>
                          <p className="text-[11px] font-medium text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* CONTACT */}
                    <td className="px-6 py-4">
                      <div className="text-xs text-gray-600 space-y-1">
                        <div className="flex items-center gap-1.5 font-medium">
                          <Phone size={13} className="text-gray-400" />
                          <span>{user.phoneNumber || 'No phone provided'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-medium">
                          <Mail size={13} className="text-gray-400" />
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </td>

                    {/* LOCATION */}
                    <td className="px-6 py-4">
                      <div className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
                        <MapPin size={14} className="text-[#111111] shrink-0" />
                        <span>{user.location || user.address || 'Location Not Specified'}</span>
                      </div>
                    </td>

                    {/* BUSINESS */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <Building size={14} className="text-gray-400 shrink-0" />
                        <span className="text-xs font-black text-[#111111] uppercase tracking-tight">
                          {user.businessName || profile?.storeName || 'N/A'}
                        </span>
                      </div>
                    </td>

                    {/* JOIN DATE */}
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium text-gray-600">
                        {new Date(user.createdAt).toLocaleDateString('en-NG', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* VIEW DETAILS */}
                        <button
                          onClick={() => setSelectedSeller(user)}
                          className="px-2.5 py-1.5 bg-white text-gray-800 hover:bg-gray-100 border border-gray-300 rounded-none text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
                          title="View Full Application Dossier"
                        >
                          <Eye size={12} />
                          Details
                        </button>

                        {/* APPROVE */}
                        <button
                          onClick={() => handleApprove(user.id)}
                          disabled={isCurrentProcessing && approveLoading}
                          className="px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-600 rounded-none text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isCurrentProcessing && approveLoading ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <CheckCircle size={12} />
                          )}
                          Approve
                        </button>

                        {/* REJECT */}
                        <button
                          onClick={() => setRejectTarget({ id: user.id, name: user.fullName || user.email })}
                          disabled={isCurrentProcessing && rejectLoading}
                          className="px-3 py-1.5 bg-white text-rose-600 hover:bg-rose-50 border border-rose-300 rounded-none text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <XCircle size={12} />
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Seller Application Dossier Modal */}
      {selectedSeller && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-none border-2 border-[#111111] shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-gray-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black uppercase tracking-tight text-[#111111]">
                    Seller Application Dossier
                  </h3>
                  <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-300">
                    Pending Review
                  </span>
                </div>
                <p className="text-xs font-semibold text-gray-500 mt-0.5">
                  Applied on {new Date(selectedSeller.createdAt).toLocaleDateString('en-NG', { dateStyle: 'full' })}
                </p>
              </div>
              <button
                onClick={() => setSelectedSeller(null)}
                className="p-1.5 text-gray-400 hover:text-[#111111] border border-gray-300 rounded-none hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Store Banner / Branding Preview */}
            <div className="relative border border-gray-200 bg-gray-50 overflow-hidden">
              <div className="h-28 w-full bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 relative">
                {selectedSeller.sellerProfile?.bannerUrl && (
                  <Image
                    src={selectedSeller.sellerProfile.bannerUrl}
                    alt="Store Banner"
                    fill
                    className="object-cover opacity-80"
                  />
                )}
              </div>
              <div className="px-6 pb-4 pt-0 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10">
                <div className="flex items-end gap-4">
                  <div className="w-20 h-20 bg-white border-2 border-[#111111] p-1 shrink-0 relative overflow-hidden shadow-md">
                    {selectedSeller.sellerProfile?.logoUrl || selectedSeller.userAvatar ? (
                      <Image
                        src={selectedSeller.sellerProfile?.logoUrl || selectedSeller.userAvatar}
                        alt="Store Logo"
                        fill
                        className="object-cover p-1"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#111111] text-[#f6c947] flex items-center justify-center font-black text-xl">
                        {selectedSeller.fullName?.[0] || 'S'}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-base font-black uppercase text-[#111111]">
                      {selectedSeller.businessName || selectedSeller.sellerProfile?.storeName || 'Unnamed Store'}
                    </h4>
                    {selectedSeller.sellerProfile?.slug && (
                      <p className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                        <Store size={12} className="text-[#f6c947]" />
                        store/{selectedSeller.sellerProfile.slug}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bio / Description */}
            {selectedSeller.sellerProfile?.bio && (
              <div className="p-4 bg-gray-50 border border-gray-200">
                <h5 className="text-[11px] font-black uppercase tracking-wider text-gray-500 mb-1">Store Description / Bio</h5>
                <p className="text-xs font-medium text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {selectedSeller.sellerProfile.bio}
                </p>
              </div>
            )}

            {/* Grid Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Merchant Contact Info */}
              <div className="p-4 border border-gray-200 space-y-3 bg-white">
                <h5 className="text-xs font-black uppercase tracking-wider text-[#111111] border-b border-gray-200 pb-2">
                  Merchant Identity & Contact
                </h5>
                <div className="text-xs space-y-2 text-gray-700 font-medium">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">Full Legal Name</span>
                    <strong className="text-[#111111]">{selectedSeller.fullName || '—'}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">Email Address</span>
                    <span className="text-gray-900">{selectedSeller.email}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">Phone Number</span>
                    <span className="text-gray-900">{selectedSeller.phoneNumber || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">Address / Location</span>
                    <span className="text-gray-900">{selectedSeller.location || selectedSeller.address || '—'}</span>
                  </div>
                </div>
              </div>

              {/* Settlement & Banking */}
              <div className="p-4 border border-gray-200 space-y-3 bg-white">
                <h5 className="text-xs font-black uppercase tracking-wider text-[#111111] border-b border-gray-200 pb-2 flex items-center gap-1.5">
                  <CreditCard size={14} />
                  Settlement Bank Details
                </h5>
                {selectedSeller.sellerProfile?.banks && selectedSeller.sellerProfile.banks.length > 0 ? (
                  <div className="space-y-2">
                    {selectedSeller.sellerProfile.banks.map((bank: any, idx: number) => (
                      <div key={idx} className="p-2.5 bg-gray-50 border border-gray-200 text-xs space-y-1">
                        <div className="flex justify-between items-center">
                          <strong className="text-[#111111] font-black uppercase">{bank.bankName || 'Bank'}</strong>
                          {bank.isDefault && (
                            <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Primary
                            </span>
                          )}
                        </div>
                        <div className="text-gray-600 font-medium">
                          Account: <span className="font-mono font-bold text-[#111111]">{bank.accountNumber}</span>
                        </div>
                        <div className="text-gray-600 font-medium">
                          Holder: <span className="text-[#111111]">{bank.accountName || selectedSeller.fullName}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-gray-500 font-semibold bg-gray-50 border border-dashed border-gray-300">
                    No settlement bank accounts attached yet.
                  </div>
                )}
              </div>
            </div>

            {/* Compliance & Security Checks */}
            <div className="p-4 border border-gray-200 bg-gray-50 space-y-2">
              <h5 className="text-xs font-black uppercase tracking-wider text-[#111111] mb-2">
                Security & Verification Checklist
              </h5>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold">
                <div className="flex items-center gap-2 p-2 bg-white border border-gray-200">
                  {selectedSeller.isEmailVerified ? <CheckCircle size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-rose-500 shrink-0" />}
                  <span>Email: {selectedSeller.isEmailVerified ? 'Verified' : 'Unverified'}</span>
                </div>
                <div className="flex items-center gap-2 p-2 bg-white border border-gray-200">
                  {selectedSeller.isTwoFactorEnabled ? <CheckCircle size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-rose-500 shrink-0" />}
                  <span>2FA: {selectedSeller.isTwoFactorEnabled ? 'Active' : 'Off'}</span>
                </div>
                <div className="flex items-center gap-2 p-2 bg-white border border-gray-200">
                  {selectedSeller.isVerified ? <CheckCircle size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-amber-500 shrink-0" />}
                  <span>KYC: {selectedSeller.isVerified ? 'Verified' : 'Pending'}</span>
                </div>
                <div className="flex items-center gap-2 p-2 bg-white border border-gray-200">
                  {selectedSeller.isOnboarded ? <CheckCircle size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-gray-400 shrink-0" />}
                  <span>Onboarded: {selectedSeller.isOnboarded ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t-2 border-gray-200 pt-4">
              <button
                onClick={() => setSelectedSeller(null)}
                className="w-full sm:w-auto px-4 py-2 border border-gray-300 text-xs font-black uppercase tracking-wider text-gray-700 bg-white hover:bg-gray-100 rounded-none transition-all cursor-pointer"
              >
                Close Dossier
              </button>

              <div className="w-full sm:w-auto flex items-center justify-end gap-3">
                <button
                  onClick={() => setRejectTarget({ id: selectedSeller.id, name: selectedSeller.fullName || selectedSeller.email })}
                  disabled={processingId === selectedSeller.id && rejectLoading}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-white text-rose-600 hover:bg-rose-50 border border-rose-300 rounded-none text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  <XCircle size={14} />
                  Reject Application
                </button>

                <button
                  onClick={() => handleApprove(selectedSeller.id)}
                  disabled={processingId === selectedSeller.id && approveLoading}
                  className="flex-1 sm:flex-initial px-5 py-2 bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-600 rounded-none text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {processingId === selectedSeller.id && approveLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <CheckCircle size={14} />
                  )}
                  Approve Seller
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Styled Rejection Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-none border-2 border-[#111111] shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-gray-200 pb-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#111111]">
                Reject Seller Application
              </h3>
              <button
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason('');
                }}
                className="p-1 text-gray-400 hover:text-[#111111] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-gray-600 font-medium">
              You are rejecting the seller application for <strong className="text-[#111111]">{rejectTarget.name}</strong>. Please provide a clear explanation below:
            </p>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-[#111111] mb-1">
                Reason for Rejection (Emailed to applicant)
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Incomplete business documents or invalid identification details provided..."
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-none text-xs text-[#111111] outline-none focus:border-[#111111] transition-all resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason('');
                }}
                disabled={rejectLoading}
                className="px-4 py-2 border border-gray-300 text-xs font-black uppercase tracking-wider text-gray-700 bg-white hover:bg-gray-100 rounded-none transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectSubmit}
                disabled={rejectLoading || !rejectReason.trim()}
                className="px-4 py-2 bg-rose-600 text-white border border-rose-600 hover:bg-rose-700 text-xs font-black uppercase tracking-wider rounded-none transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {rejectLoading ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <XCircle size={13} />
                )}
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}