import { UserData } from '@/app/(dashboards)/dashboard/admin/customers/page';
import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle, XCircle, RotateCcw, X, UserX } from 'lucide-react';
import { formatCurrency } from '@/helpers/functions';

interface Props {
  user: UserData;
  onClose: () => void;
  onSuspend: () => void;
  onActivate: () => void;
  onRestore?: () => void;
}

const AdminUserDetailModal = ({ user, onClose, onSuspend, onActivate, onRestore }: Props) => {
  const isDeleted = !!user.deletedAt || user.status === 'deleted';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-none border-2 border-[#111111] p-6 space-y-6 shadow-2xl">

        {/* Header */}
        <div className="flex justify-between items-center border-b-2 border-gray-200 pb-3">
          <div className="flex items-center gap-2.5">
            <h3 className="text-lg font-black uppercase tracking-tight text-[#111111]">User Account Dossier</h3>
            <span className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-wider border ${
              isDeleted
                ? 'bg-rose-50 text-rose-700 border-rose-300'
                : user.status === 'suspended'
                ? 'bg-red-50 text-red-700 border-red-300'
                : 'bg-emerald-50 text-emerald-800 border-emerald-300'
            }`}>
              {isDeleted ? 'Deleted Account' : user.status === 'suspended' ? 'Suspended' : 'Active'}
            </span>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-gray-100 text-gray-500 hover:text-[#111111] border border-gray-300 rounded-none transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Deletion Warning Banner if Deleted */}
        {isDeleted && (
          <div className="p-3.5 bg-rose-50 border border-rose-300 flex items-start gap-3 text-xs text-rose-900">
            <UserX className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-black uppercase tracking-wider text-[11px] text-rose-900">This account was soft-deleted</p>
              {user.deletedAt && (
                <p className="font-medium text-rose-800 text-[11px]">
                  <strong>Deleted On:</strong> {new Date(user.deletedAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              )}
              {user.deleteReason && (
                <p className="font-medium text-rose-800 text-[11px]">
                  <strong>Reason:</strong> {user.deleteReason}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Profile */}
        <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-gray-700 bg-gray-50/50 p-4 border border-gray-200">
          <div><b className="text-[#111111] uppercase tracking-wider text-[10px] block text-gray-500">Full Name</b> {user.fullName || '—'}</div>
          <div><b className="text-[#111111] uppercase tracking-wider text-[10px] block text-gray-500">Email Address</b> {user.email}</div>
          <div><b className="text-[#111111] uppercase tracking-wider text-[10px] block text-gray-500">Platform Role</b> <span className="uppercase font-black">{user.role}</span></div>
          <div><b className="text-[#111111] uppercase tracking-wider text-[10px] block text-gray-500">Member Since</b> {new Date(user.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
          <div><b className="text-[#111111] uppercase tracking-wider text-[10px] block text-gray-500">Phone Number</b> {user.phoneNumber ?? '—'}</div>
          <div><b className="text-[#111111] uppercase tracking-wider text-[10px] block text-gray-500">Location</b> {user.location ?? '—'}</div>
          {user.businessName && (
            <div className="col-span-2"><b className="text-[#111111] uppercase tracking-wider text-[10px] block text-gray-500">Business / Trade Name</b> {user.businessName}</div>
          )}
          <div className="col-span-2"><b className="text-[#111111] uppercase tracking-wider text-[10px] block text-gray-500">Lifetime Volume</b> <span className="font-black text-sm text-[#111111]">{formatCurrency(Number(user.lifetimeSalesVolume || 0))}</span></div>
        </div>

        {/* Security / Verification */}
        <div className="border-t border-gray-200 pt-4">
          <h4 className="font-black uppercase tracking-wider text-[#111111] text-xs mb-3">Security & Compliance Verification</h4>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <div className="flex items-center gap-2 p-2 border border-gray-200 bg-white">
              {user.isEmailVerified ? <CheckCircle size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-rose-500 shrink-0" />}
              <span className="text-gray-700">Email Verified: {user.isEmailVerified ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center gap-2 p-2 border border-gray-200 bg-white">
              {user.isTwoFactorEnabled ? <CheckCircle size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-rose-500 shrink-0" />}
              <span className="text-gray-700">2FA Active: {user.isTwoFactorEnabled ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center gap-2 p-2 border border-gray-200 bg-white">
              {user.isVerified ? <CheckCircle size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-rose-500 shrink-0" />}
              <span className="text-gray-700">KYC Verified: {user.isVerified ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex items-center gap-2 p-2 border border-gray-200 bg-white">
              {user.isOnboarded ? <CheckCircle size={14} className="text-emerald-600 shrink-0" /> : <XCircle size={14} className="text-rose-500 shrink-0" />}
              <span className="text-gray-700">Profile Onboarded: {user.isOnboarded ? 'Yes' : 'No'}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center border-t-2 border-gray-200 pt-4">
          <button
            onClick={onClose}
            className="text-xs font-black uppercase tracking-wider px-4 py-2 rounded-none border border-gray-300 text-gray-700 bg-white hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Close
          </button>
          
          <div className="flex items-center gap-2">
            {isDeleted ? (
              onRestore && (
                <button
                  className="text-xs font-black uppercase tracking-wider px-4 py-2 rounded-none bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                  onClick={onRestore}
                >
                  <RotateCcw size={13} />
                  Restore Account
                </button>
              )
            ) : user.isSuspended || user.status === 'suspended' ? (
              <button
                className="text-xs font-black uppercase tracking-wider px-4 py-2 rounded-none bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                onClick={onActivate}
              >
                Activate Account
              </button>
            ) : (
              <button
                className="text-xs font-black uppercase tracking-wider px-4 py-2 rounded-none bg-rose-50 text-rose-800 border border-rose-300 hover:bg-rose-100 transition-colors cursor-pointer"
                onClick={onSuspend}
              >
                Suspend Account
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUserDetailModal;