'use client'

import React, { useEffect, useState } from 'react'
import { Loader2, Trash2, Star, ArrowDownLeft, ArrowUpRight, History } from 'lucide-react'
import { toast } from 'react-toastify'
import { useApi } from '@/hooks/useApi'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import ConfirmModal from '../ConfirmModal'

type Bank = {
  name: string
  code: string
}

type SavedBank = {
  id: string
  bankName: string
  bankCode: string
  accountNumber: string
  accountName: string
  isPrimary: boolean
  paystackRecipientCode?: string | null
  flutterwaveRecipientCode?: string | null
}

type WalletData = {
  availableBalance: number
  pendingBalance: number
}

type WalletTransaction = {
  id: string
  amount: number | string
  type: string
  status: string
  reference?: string
  createdAt: string
}

type GatewayOption = 'paystack' | 'flutterwave'

const PaymentSettings = () => {
  const fetcher = useApi()
  const queryClient = useQueryClient()

  const [verifying, setVerifying] = useState(false)
  const [isAddBankOpen, setIsAddBankOpen] = useState(false)
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false)
  const [bankGateway, setBankGateway] = useState<GatewayOption>('paystack')
  const [withdrawGateway, setWithdrawGateway] = useState<GatewayOption>('paystack')

  const [newBank, setNewBank] = useState({
    bankCode: '',
    accountNumber: '',
    accountName: '',
  })

  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [removeBankConfirmId, setRemoveBankConfirmId] = useState<string | null>(null)

  const safeFetch = async <T,>(
    url: string,
    options?: RequestInit
  ): Promise<T> => {
    const res = await fetcher(url, options)
    if (!res?.success) {
      throw new Error(res?.message || 'Something went wrong')
    }
    return res.data as T
  }

  const api = {
    getBanks: (gw: GatewayOption) => safeFetch<Bank[]>(`/api/payments/banks?gateway=${gw}`),
    getSavedBanks: () => safeFetch<SavedBank[]>('/api/sellers/banks'),
    getWallet: () => safeFetch<WalletData>('/api/wallet/balance'),
    getTransactions: () => safeFetch<WalletTransaction[]>('/api/wallet/transactions'),

    resolveAccount: (account: string, bank: string, gw: GatewayOption) =>
      safeFetch<{ account_name: string }>(
        `/api/payments/resolve?account=${account}&bank=${bank}&gateway=${gw}`
      ),

    createBank: (payload: any) =>
      safeFetch<SavedBank>('/api/sellers/banks', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),

    deleteBank: (id: string) =>
      safeFetch(`/api/sellers/banks/${id}`, { method: 'DELETE' }),

    setPrimary: (id: string) =>
      safeFetch(`/api/sellers/banks/${id}`, { method: 'PATCH' }),

    withdraw: (payload: { amount: number; bankAccountId: string; paymentMethod: GatewayOption }) =>
      safeFetch('/api/wallet/withdraw', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  }

  const { data: banksList = [] } = useQuery({
    queryKey: ['payments', 'banks', bankGateway],
    queryFn: () => api.getBanks(bankGateway),
    staleTime: 10 * 60 * 1000,
  })

  const { data: savedBanks = [], isLoading: loadingBanks } = useQuery({
    queryKey: ['sellers', 'banks'],
    queryFn: () => api.getSavedBanks(),
    staleTime: 30 * 1000,
  })

  const { data: wallet = null, isLoading: loadingWallet } = useQuery({
    queryKey: ['wallet', 'balance'],
    queryFn: () => api.getWallet(),
    staleTime: 30 * 1000,
  })

  const { data: transactions = [], isLoading: loadingTx } = useQuery({
    queryKey: ['wallet', 'transactions'],
    queryFn: () => api.getTransactions(),
    staleTime: 30 * 1000,
  })

  const loadingData = loadingBanks || loadingWallet

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (newBank.accountNumber.length !== 10 || !newBank.bankCode) return

      setVerifying(true)
      try {
        const res = await api.resolveAccount(
          newBank.accountNumber,
          newBank.bankCode,
          bankGateway
        )
        setNewBank((prev) => ({
          ...prev,
          accountName: res.account_name,
        }))
      } catch {
        setNewBank((prev) => ({ ...prev, accountName: '' }))
      } finally {
        setVerifying(false)
      }
    }, 500)

    return () => clearTimeout(timeout)
  }, [newBank.accountNumber, newBank.bankCode, bankGateway])

  const addBankMutation = useMutation({
    mutationFn: (payload: any) => api.createBank(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sellers', 'banks'] })
      setIsAddBankOpen(false)
      setNewBank({ bankCode: '', accountNumber: '', accountName: '' })
      toast.success('Bank linked')
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to link bank')
    },
  })

  const deleteBankMutation = useMutation({
    mutationFn: (id: string) => api.deleteBank(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sellers', 'banks'] })
      toast.success('Bank details removed')
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to remove bank')
    },
  })

  const setPrimaryMutation = useMutation({
    mutationFn: (id: string) => api.setPrimary(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sellers', 'banks'] })
      toast.success('Primary updated')
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to update primary bank')
    },
  })

  const withdrawMutation = useMutation({
    mutationFn: (payload: { amount: number; bankAccountId: string; paymentMethod: GatewayOption }) =>
      api.withdraw(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet', 'balance'] })
      queryClient.invalidateQueries({ queryKey: ['wallet', 'transactions'] })
      toast.success('Withdrawal request submitted')
      setWithdrawAmount('')
      setIsWithdrawOpen(false)
    },
    onError: (err: any) => {
      toast.error(err.message || 'Withdrawal failed')
    },
  })

  const saving = addBankMutation.isPending || withdrawMutation.isPending

  const handleAddBank = () => {
    const selectedBank = banksList.find((b) => b.code === newBank.bankCode)
    if (!selectedBank) return toast.error('Select a bank')
    if (!newBank.accountName) return toast.error('Invalid account')

    addBankMutation.mutate({
      bankName: selectedBank.name,
      bankCode: newBank.bankCode,
      accountNumber: newBank.accountNumber,
      accountName: newBank.accountName,
    })
  }

  const handleWithdraw = () => {
    const amount = Number(withdrawAmount)
    const primary = savedBanks.find((b) => b.isPrimary)

    if (!amount || amount <= 0) return toast.error('Invalid amount')
    if (!primary) return toast.error('Set a primary bank')
    if (amount > (wallet?.availableBalance ?? 0)) return toast.error('Insufficient balance')

    withdrawMutation.mutate({
      amount,
      bankAccountId: primary.id,
      paymentMethod: withdrawGateway,
    })
  }

  if (loadingData) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-[#111111]" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* WALLET */}
      <div className="bg-white p-6 rounded-lg border border-gray-300 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
          <div>
            <h3 className="font-black uppercase tracking-tight text-[#111111] text-base">Wallet Balance</h3>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-0.5">Real-time store funds and pending escrow payouts</p>
          </div>

          <button
            onClick={() => setIsWithdrawOpen(true)}
            className="bg-[#f6c947] text-[#111111] border-2 border-[#f6c947] hover:bg-[#111111] hover:text-[#f6c947] hover:border-[#111111] px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all shadow-sm cursor-pointer"
          >
            Withdraw Funds
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 bg-gray-50 border border-gray-300 rounded-lg">
            <span className="text-xs font-black uppercase tracking-wider text-gray-500 block">Available For Payout</span>
            <span className="text-2xl font-black text-[#111111] mt-1 block">
              ₦{Number(wallet?.availableBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="p-4 bg-gray-50 border border-gray-300 rounded-lg">
            <span className="text-xs font-black uppercase tracking-wider text-gray-500 block">Pending Clearance (Escrow)</span>
            <span className="text-2xl font-black text-amber-700 mt-1 block">
              ₦{Number(wallet?.pendingBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* BANKS */}
      <div className="bg-white p-6 rounded-lg border border-gray-300 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-gray-200 pb-4">
          <div>
            <h3 className="font-black uppercase tracking-tight text-[#111111] text-base">Settlement Accounts</h3>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-0.5">Manage bank accounts where your earnings will be deposited</p>
          </div>
          <button
            onClick={() => setIsAddBankOpen(true)}
            className="text-xs font-black uppercase tracking-wider bg-[#111111] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] border border-[#111111] px-4 py-2 rounded-lg transition-all cursor-pointer"
          >
            Add Bank
          </button>
        </div>

        {savedBanks.length === 0 ? (
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400 text-center py-6">No bank accounts linked yet.</p>
        ) : (
          savedBanks.map((bank) => (
            <div
              key={bank.id}
              className={`flex justify-between items-center border p-4 rounded-lg transition-all ${
                bank.isPrimary ? 'border-[#111111] bg-gray-50/70' : 'border-gray-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-black text-sm uppercase tracking-wider text-[#111111]">{bank.bankName}</p>
                  {bank.isPrimary && (
                    <span className="bg-[#f6c947] text-[#111111] text-[10px] font-black uppercase px-2 py-0.5 rounded-lg border border-[#111111]">
                      Primary
                    </span>
                  )}
                  {bank.paystackRecipientCode && (
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[9px] font-black uppercase px-1.5 py-0.5">
                      Paystack Ready
                    </span>
                  )}
                  {bank.flutterwaveRecipientCode && (
                    <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-black uppercase px-1.5 py-0.5">
                      Flutterwave Ready
                    </span>
                  )}
                </div>
                <p className="text-xs font-mono font-bold text-gray-700 mt-0.5">{bank.accountNumber}</p>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">{bank.accountName}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPrimaryMutation.mutate(bank.id)}
                  title={bank.isPrimary ? 'Primary Account' : 'Set as Primary'}
                  className="p-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <Star
                    size={15}
                    className={bank.isPrimary ? 'text-amber-500 fill-amber-500' : 'text-gray-400'}
                  />
                </button>

                <button
                  onClick={() => setRemoveBankConfirmId(bank.id)}
                  title="Remove Account"
                  className="p-2 border border-rose-200 text-rose-600 rounded-lg bg-white hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ADD BANK PANEL */}
      {isAddBankOpen && (
        <div className="p-6 border border-gray-300 rounded-lg bg-white space-y-4 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="font-black uppercase tracking-tight text-[#111111] text-sm">Add New Bank Account</h4>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase">
              <span className="text-gray-500">Verify via:</span>
              {(['paystack', 'flutterwave'] as const).map((gw) => (
                <button
                  key={gw}
                  type="button"
                  onClick={() => {
                    setBankGateway(gw)
                    setNewBank({ bankCode: '', accountNumber: '', accountName: '' })
                  }}
                  className={`px-2.5 py-1 border text-[10px] font-black uppercase cursor-pointer ${
                    bankGateway === gw
                      ? 'bg-[#111111] text-[#f6c947] border-[#111111]'
                      : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  {gw}
                </button>
              ))}
            </div>
          </div>

          <select
            value={newBank.bankCode}
            onChange={(e) => setNewBank((p) => ({ ...p, bankCode: e.target.value }))}
            className="border border-gray-300 rounded-lg p-2.5 w-full text-xs font-semibold bg-white outline-none focus:border-[#111111]"
          >
            <option value="">Select Bank</option>
            {banksList.map((b, idx) => (
              <option key={`${b.code}-${idx}`} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="10-Digit Account Number"
            value={newBank.accountNumber}
            onChange={(e) => setNewBank((p) => ({ ...p, accountNumber: e.target.value }))}
            className="border border-gray-300 rounded-lg p-2.5 w-full text-xs font-semibold bg-white outline-none focus:border-[#111111]"
          />

          <input
            type="text"
            placeholder="Account Name (Auto-resolved)"
            value={newBank.accountName}
            readOnly
            className="border border-gray-300 rounded-lg p-2.5 w-full bg-gray-100 text-xs font-bold text-[#111111]"
          />

          {verifying && <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Resolving account name...</p>}

          <div className="flex gap-2 justify-end pt-2">
            <button
              onClick={() => setIsAddBankOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-black uppercase tracking-wider text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleAddBank}
              disabled={saving || !newBank.accountName}
              className="px-5 py-2 bg-[#f6c947] text-[#111111] border-2 border-[#f6c947] hover:bg-[#111111] hover:text-[#f6c947] hover:border-[#111111] text-xs font-black uppercase tracking-wider rounded-lg disabled:opacity-50 transition-all cursor-pointer"
            >
              Save Bank
            </button>
          </div>
        </div>
      )}

      {/* WITHDRAW PANEL */}
      {isWithdrawOpen && (
        <div className="p-6 border border-gray-300 rounded-lg bg-white space-y-4 shadow-sm">
          <h4 className="font-black uppercase tracking-tight text-[#111111] text-sm">Withdraw to Primary Account</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="number"
              min="1"
              placeholder="Amount to withdraw (₦)"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="border border-gray-300 rounded-lg p-2.5 w-full text-xs font-semibold bg-white outline-none focus:border-[#111111]"
            />

            <select
              value={withdrawGateway}
              onChange={(e) => setWithdrawGateway(e.target.value as GatewayOption)}
              className="border border-gray-300 rounded-lg p-2.5 w-full text-xs font-black uppercase bg-white outline-none focus:border-[#111111]"
            >
              <option value="paystack">Payout via Paystack</option>
              <option value="flutterwave">Payout via Flutterwave</option>
            </select>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setIsWithdrawOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-black uppercase tracking-wider text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleWithdraw}
              disabled={saving}
              className="bg-[#f6c947] text-[#111111] border-2 border-[#f6c947] hover:bg-[#111111] hover:text-[#f6c947] hover:border-[#111111] px-5 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
            >
              Confirm Withdrawal
            </button>
          </div>
        </div>
      )}

      {/* WALLET TRANSACTION HISTORY */}
      <div className="bg-white p-6 rounded-lg border border-gray-300 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div className="flex items-center gap-2">
            <History size={18} className="text-[#f6c947]" />
            <div>
              <h3 className="font-black uppercase tracking-tight text-[#111111] text-base">Transaction Ledger</h3>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mt-0.5">
                Escrow credits, released revenue, and payout withdrawals
              </p>
            </div>
          </div>
          <span className="text-xs font-black uppercase text-gray-400">
            {transactions.length} entries
          </span>
        </div>

        {loadingTx ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="animate-spin text-gray-400" size={20} />
          </div>
        ) : transactions.length === 0 ? (
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400 text-center py-6">
            No wallet transactions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[10px] font-black uppercase tracking-wider text-gray-500 bg-gray-50">
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((tx) => {
                  const amt = Number(tx.amount || 0)
                  const isDebit = amt < 0 || tx.type?.toLowerCase() === 'withdrawal'
                  return (
                    <tr key={tx.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-bold uppercase text-[#111111] flex items-center gap-2">
                        {isDebit ? (
                          <ArrowUpRight size={14} className="text-rose-600" />
                        ) : (
                          <ArrowDownLeft size={14} className="text-emerald-600" />
                        )}
                        <span>{tx.type?.replace(/_/g, ' ')}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-gray-500">
                        {tx.reference ? `#${tx.reference.slice(0, 8)}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(tx.createdAt).toLocaleDateString('en-NG', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 border text-[9px] font-black uppercase ${
                            tx.status === 'completed'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : tx.status === 'failed' || tx.status === 'refunded'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-right font-black ${isDebit ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {isDebit ? '-' : '+'}₦{Math.abs(amt).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={Boolean(removeBankConfirmId)}
        onClose={() => setRemoveBankConfirmId(null)}
        onConfirm={() => {
          if (removeBankConfirmId) deleteBankMutation.mutate(removeBankConfirmId)
        }}
        title="Remove Bank Account"
        message="Are you sure you want to remove this bank account? You will no longer be able to withdraw to it."
        confirmText="Remove Bank"
        variant="danger"
      />
    </div>
  )
}

export default PaymentSettings
