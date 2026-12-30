'use client';

export const dynamic = 'force-dynamic';
import React, { useState, useEffect } from 'react';
import {
  Shield, Bell, CreditCard, Store, Mail, ChevronRight, Zap, ArrowUpRight, Save, Loader2, Truck
} from 'lucide-react';
import Security from '@/app/components/AdminComponents/Security';
import GeneralSettings from '@/app/components/AdminComponents/GeneralSettings';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { useApi } from '@/hooks/useApi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';

const Settings: React.FC = () => {
  const fetcher = useApi();
  const queryClient = useQueryClient();
  const [activeSubTab, setActiveSubTab] = useState('general');

  // Notification Channel Settings (DB backed)
  const { data: rawSettings } = useQuery({
    queryKey: queryKeys.settings.notifications(),
    queryFn: async () => {
      const res = await fetch('/api/notifications/settings');
      return await res.json();
    },
    staleTime: 60 * 1000,
  });

  const settings = rawSettings || {
    emailNotificationsEnabled: true,
    pushNotificationsEnabled: true,
  };

  // System Settings (DB backed — gateway fees & commission)
  const { data: systemSettings } = useQuery({
    queryKey: queryKeys.settings.general(),
    queryFn: async () => fetcher('/api/system-settings'),
    staleTime: 60 * 1000,
  });

  const [gatewayConfig, setGatewayConfig] = useState({
    GATEWAY_PAYSTACK_PERCENT: '1.5',
    GATEWAY_PAYSTACK_FLAT_FEE: '100',
    GATEWAY_PAYSTACK_CAP: '2000',
    GATEWAY_PAYSTACK_MIN_FOR_FLAT: '2500',
    GATEWAY_FLUTTERWAVE_PERCENT: '1.4',
    GATEWAY_FLUTTERWAVE_FLAT_FEE: '0',
    GATEWAY_FLUTTERWAVE_CAP: '2000',
    GATEWAY_FLUTTERWAVE_MIN_FOR_FLAT: '0',
  });

  const [shippingConfig, setShippingConfig] = useState({
    DELIVERY_FEE: '0',
    INTERNATIONAL_DELIVERY_FEE: '0',
    FREE_DELIVERY_ENABLED: false,
    FREE_DELIVERY_THRESHOLD: '0',
    DELIVERY_ESTIMATE_TEXT: '',
  });

  useEffect(() => {
    if (!systemSettings) return;
    const toPct = (v: any, fallback: string) => {
      if (v == null) return fallback;
      const n = parseFloat(String(v));
      if (Number.isNaN(n)) return fallback;
      return String(n < 1 ? Number((n * 100).toFixed(3)) : n);
    };
    setGatewayConfig({
      GATEWAY_PAYSTACK_PERCENT: toPct(systemSettings.GATEWAY_PAYSTACK_PERCENT, '1.5'),
      GATEWAY_PAYSTACK_FLAT_FEE: String(systemSettings.GATEWAY_PAYSTACK_FLAT_FEE ?? '100'),
      GATEWAY_PAYSTACK_CAP: String(systemSettings.GATEWAY_PAYSTACK_CAP ?? '2000'),
      GATEWAY_PAYSTACK_MIN_FOR_FLAT: String(systemSettings.GATEWAY_PAYSTACK_MIN_FOR_FLAT ?? '2500'),
      GATEWAY_FLUTTERWAVE_PERCENT: toPct(systemSettings.GATEWAY_FLUTTERWAVE_PERCENT, '1.4'),
      GATEWAY_FLUTTERWAVE_FLAT_FEE: String(systemSettings.GATEWAY_FLUTTERWAVE_FLAT_FEE ?? '0'),
      GATEWAY_FLUTTERWAVE_CAP: String(systemSettings.GATEWAY_FLUTTERWAVE_CAP ?? '2000'),
      GATEWAY_FLUTTERWAVE_MIN_FOR_FLAT: String(systemSettings.GATEWAY_FLUTTERWAVE_MIN_FOR_FLAT ?? '0'),
    });
    setShippingConfig({
      DELIVERY_FEE: String(systemSettings.DELIVERY_FEE ?? '0'),
      INTERNATIONAL_DELIVERY_FEE: String(systemSettings.INTERNATIONAL_DELIVERY_FEE ?? '0'),
      FREE_DELIVERY_ENABLED: String(systemSettings.FREE_DELIVERY_ENABLED ?? 'false').toLowerCase() === 'true',
      FREE_DELIVERY_THRESHOLD: String(systemSettings.FREE_DELIVERY_THRESHOLD ?? '0'),
      DELIVERY_ESTIMATE_TEXT: String(systemSettings.DELIVERY_ESTIMATE_TEXT ?? ''),
    });
  }, [systemSettings]);

  const saveShippingMutation = useMutation({
    mutationFn: async () => {
      return fetcher('/api/system-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          DELIVERY_FEE: String(Math.max(0, Number(shippingConfig.DELIVERY_FEE) || 0)),
          INTERNATIONAL_DELIVERY_FEE: String(
            Math.max(0, Number(shippingConfig.INTERNATIONAL_DELIVERY_FEE) || 0)
          ),
          FREE_DELIVERY_ENABLED: String(Boolean(shippingConfig.FREE_DELIVERY_ENABLED)),
          FREE_DELIVERY_THRESHOLD: String(Math.max(0, Number(shippingConfig.FREE_DELIVERY_THRESHOLD) || 0)),
          DELIVERY_ESTIMATE_TEXT: shippingConfig.DELIVERY_ESTIMATE_TEXT.trim(),
        }),
      });
    },
    onSuccess: () => {
      toast.success('Delivery & shipping settings saved');
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.general() });
      queryClient.invalidateQueries({ queryKey: ['system-settings', 'shipping'] });
    },
    onError: () => {
      toast.error('Failed to update delivery settings');
    },
  });

  const saveGatewayMutation = useMutation({
    mutationFn: async () => {
      const toDecimal = (val: string) => {
        const n = parseFloat(val);
        if (Number.isNaN(n)) return 0;
        return n > 1 ? Number((n / 100).toFixed(5)) : n;
      };
      return fetcher('/api/system-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          GATEWAY_PAYSTACK_PERCENT: toDecimal(gatewayConfig.GATEWAY_PAYSTACK_PERCENT),
          GATEWAY_PAYSTACK_FLAT_FEE: Number(gatewayConfig.GATEWAY_PAYSTACK_FLAT_FEE) || 0,
          GATEWAY_PAYSTACK_CAP: Number(gatewayConfig.GATEWAY_PAYSTACK_CAP) || 0,
          GATEWAY_PAYSTACK_MIN_FOR_FLAT: Number(gatewayConfig.GATEWAY_PAYSTACK_MIN_FOR_FLAT) || 0,
          GATEWAY_FLUTTERWAVE_PERCENT: toDecimal(gatewayConfig.GATEWAY_FLUTTERWAVE_PERCENT),
          GATEWAY_FLUTTERWAVE_FLAT_FEE: Number(gatewayConfig.GATEWAY_FLUTTERWAVE_FLAT_FEE) || 0,
          GATEWAY_FLUTTERWAVE_CAP: Number(gatewayConfig.GATEWAY_FLUTTERWAVE_CAP) || 0,
          GATEWAY_FLUTTERWAVE_MIN_FOR_FLAT: Number(gatewayConfig.GATEWAY_FLUTTERWAVE_MIN_FOR_FLAT) || 0,
        }),
      });
    },
    onSuccess: () => {
      toast.success('Payment gateway fee configuration saved');
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.general() });
    },
    onError: () => {
      toast.error('Failed to update payment gateway configuration');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ key, newVal }: { key: string; newVal: boolean }) => {
      const res = await fetch('/api/notifications/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: newVal }),
      });
      return await res.json();
    },
    onSuccess: () => {
      toast.success('Notification preference updated');
      queryClient.invalidateQueries({ queryKey: queryKeys.settings.notifications() });
    },
    onError: () => {
      toast.error('Failed to update notification preference');
    },
  });

  const toggleSetting = (key: 'emailNotificationsEnabled' | 'pushNotificationsEnabled') => {
    toggleMutation.mutate({ key, newVal: !settings[key] });
  };

  const renderPayments = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-lg border-2 border-gray-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-gray-200 pb-5">
          <div>
            <div className="flex items-center gap-2 text-[#111111] mb-1">
              <CreditCard size={20} className="text-[#f6c947]" />
              <h3 className="text-xl font-black uppercase tracking-tight">Payment Gateways &amp; Fee Matrix</h3>
            </div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
              Configure live Paystack and Flutterwave transaction fee formulas stored in System Settings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => saveGatewayMutation.mutate()}
            disabled={saveGatewayMutation.isPending}
            className="flex items-center gap-2 bg-[#f6c947] text-[#111111] border-2 border-[#f6c947] hover:bg-[#042972] hover:text-[#f6c947] hover:border-[#111111] px-5 py-2.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
          >
            {saveGatewayMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>Save Fee Matrix</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Paystack */}
          <div className="p-5 border-2 border-gray-200 bg-gray-50/50 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#111111]">Paystack Gateway</span>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-300 text-[9px] font-black uppercase tracking-wider">
                Active · Default
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-black uppercase text-[10px] text-gray-600 mb-1">Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={gatewayConfig.GATEWAY_PAYSTACK_PERCENT}
                  onChange={(e) => setGatewayConfig((p) => ({ ...p, GATEWAY_PAYSTACK_PERCENT: e.target.value }))}
                  className="w-full border border-gray-300 bg-white px-3 py-2 font-bold outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block font-black uppercase text-[10px] text-gray-600 mb-1">Flat Fee (₦)</label>
                <input
                  type="number"
                  value={gatewayConfig.GATEWAY_PAYSTACK_FLAT_FEE}
                  onChange={(e) => setGatewayConfig((p) => ({ ...p, GATEWAY_PAYSTACK_FLAT_FEE: e.target.value }))}
                  className="w-full border border-gray-300 bg-white px-3 py-2 font-bold outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block font-black uppercase text-[10px] text-gray-600 mb-1">Fee Cap (₦)</label>
                <input
                  type="number"
                  value={gatewayConfig.GATEWAY_PAYSTACK_CAP}
                  onChange={(e) => setGatewayConfig((p) => ({ ...p, GATEWAY_PAYSTACK_CAP: e.target.value }))}
                  className="w-full border border-gray-300 bg-white px-3 py-2 font-bold outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block font-black uppercase text-[10px] text-gray-600 mb-1">Min For Flat (₦)</label>
                <input
                  type="number"
                  value={gatewayConfig.GATEWAY_PAYSTACK_MIN_FOR_FLAT}
                  onChange={(e) => setGatewayConfig((p) => ({ ...p, GATEWAY_PAYSTACK_MIN_FOR_FLAT: e.target.value }))}
                  className="w-full border border-gray-300 bg-white px-3 py-2 font-bold outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </div>

          {/* Flutterwave */}
          <div className="p-5 border-2 border-gray-200 bg-gray-50/50 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#111111]">Flutterwave Gateway</span>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-300 text-[9px] font-black uppercase tracking-wider">
                Active
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-black uppercase text-[10px] text-gray-600 mb-1">Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={gatewayConfig.GATEWAY_FLUTTERWAVE_PERCENT}
                  onChange={(e) => setGatewayConfig((p) => ({ ...p, GATEWAY_FLUTTERWAVE_PERCENT: e.target.value }))}
                  className="w-full border border-gray-300 bg-white px-3 py-2 font-bold outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block font-black uppercase text-[10px] text-gray-600 mb-1">Flat Fee (₦)</label>
                <input
                  type="number"
                  value={gatewayConfig.GATEWAY_FLUTTERWAVE_FLAT_FEE}
                  onChange={(e) => setGatewayConfig((p) => ({ ...p, GATEWAY_FLUTTERWAVE_FLAT_FEE: e.target.value }))}
                  className="w-full border border-gray-300 bg-white px-3 py-2 font-bold outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block font-black uppercase text-[10px] text-gray-600 mb-1">Fee Cap (₦)</label>
                <input
                  type="number"
                  value={gatewayConfig.GATEWAY_FLUTTERWAVE_CAP}
                  onChange={(e) => setGatewayConfig((p) => ({ ...p, GATEWAY_FLUTTERWAVE_CAP: e.target.value }))}
                  className="w-full border border-gray-300 bg-white px-3 py-2 font-bold outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block font-black uppercase text-[10px] text-gray-600 mb-1">Min For Flat (₦)</label>
                <input
                  type="number"
                  value={gatewayConfig.GATEWAY_FLUTTERWAVE_MIN_FOR_FLAT}
                  onChange={(e) => setGatewayConfig((p) => ({ ...p, GATEWAY_FLUTTERWAVE_MIN_FOR_FLAT: e.target.value }))}
                  className="w-full border border-gray-300 bg-white px-3 py-2 font-bold outline-none focus:border-[#111111]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t-2 border-gray-200 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => setActiveSubTab('general')}
            className="text-xs font-black uppercase tracking-wider text-[#111111] bg-[#f6c947] border border-[#f6c947] hover:bg-[#042972] hover:text-[#f6c947] hover:border-[#111111] px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Global Commission Matrix</span>
            <ArrowUpRight size={14} />
          </button>
          <Link
            href="/dashboard/admin/withdrawals"
            className="text-xs font-black uppercase tracking-wider text-[#111111] bg-white border-2 border-[#111111] hover:bg-[#042972] hover:text-white px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5"
          >
            <span>Manage Seller Payouts</span>
            <ArrowUpRight size={14} />
          </Link>
          <Link
            href="/dashboard/admin/categories"
            className="text-xs font-black uppercase tracking-wider text-[#111111] bg-white border-2 border-[#111111] hover:bg-[#042972] hover:text-white px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5"
          >
            <span>Category-Specific Commissions</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-lg border-2 border-gray-200 shadow-xs space-y-6">
        <div className="border-b-2 border-gray-200 pb-5">
          <div className="flex items-center gap-2 text-[#111111] mb-1">
            <Bell size={20} className="text-[#f6c947]" />
            <h3 className="text-xl font-black uppercase tracking-tight">Notification Channels</h3>
          </div>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
            Live SSE in-app alerts are always active for disputes, payouts, and support inquiries. Toggle external dispatch channels below.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border-2 border-gray-200 bg-gray-50/50">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#042972] text-[#f6c947] border border-[#111111] rounded-lg flex items-center justify-center shrink-0">
                <Mail size={22} />
              </div>
              <div>
                <p className="text-sm font-black text-[#111111] uppercase tracking-tight">Email Notifications</p>
                <p className="text-xs text-gray-500 font-medium leading-relaxed max-w-md mt-0.5">
                  Receive transactional email alerts via ZeptoMail when new disputes, payout requests, or contact inquiries arrive.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleSetting('emailNotificationsEnabled')}
              className={`w-16 h-8 rounded-lg relative transition-all duration-200 border-2 cursor-pointer shrink-0 ${
                settings.emailNotificationsEnabled
                  ? 'bg-[#042972] border-[#111111]'
                  : 'bg-gray-200 border-gray-300'
              }`}
            >
              <div
                className={`absolute top-0.5 w-6 h-6 rounded-lg transition-all duration-200 flex items-center justify-center font-black text-[9px] ${
                  settings.emailNotificationsEnabled
                    ? 'right-0.5 bg-[#f6c947] text-[#111111]'
                    : 'left-0.5 bg-white text-gray-400'
                }`}
              >
                {settings.emailNotificationsEnabled ? 'ON' : 'OFF'}
              </div>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 border-2 border-gray-200 bg-gray-50/50">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#042972] text-[#f6c947] border border-[#111111] rounded-lg flex items-center justify-center shrink-0">
                <Zap size={22} />
              </div>
              <div>
                <p className="text-sm font-black text-[#111111] uppercase tracking-tight">External Push Webhook</p>
                <p className="text-xs text-gray-500 font-medium leading-relaxed max-w-md mt-0.5">
                  Dispatch push payloads to your configured <code>PUSH_WEBHOOK_URL</code> (FCM/OneSignal relay) for admin events.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleSetting('pushNotificationsEnabled')}
              className={`w-16 h-8 rounded-lg relative transition-all duration-200 border-2 cursor-pointer shrink-0 ${
                settings.pushNotificationsEnabled
                  ? 'bg-[#042972] border-[#111111]'
                  : 'bg-gray-200 border-gray-300'
              }`}
            >
              <div
                className={`absolute top-0.5 w-6 h-6 rounded-lg transition-all duration-200 flex items-center justify-center font-black text-[9px] ${
                  settings.pushNotificationsEnabled
                    ? 'right-0.5 bg-[#f6c947] text-[#111111]'
                    : 'left-0.5 bg-white text-gray-400'
                }`}
              >
                {settings.pushNotificationsEnabled ? 'ON' : 'OFF'}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderShipping = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 sm:p-8 rounded-lg border-2 border-gray-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-gray-200 pb-5">
          <div>
            <div className="flex items-center gap-2 text-[#111111] mb-1">
              <Truck size={20} className="text-[#f6c947]" />
              <h3 className="text-xl font-black uppercase tracking-tight">Delivery &amp; Shipping Fees</h3>
            </div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
              Control the exact delivery fee shown on product pages, cart, and charged at checkout.
            </p>
          </div>

          <button
            type="button"
            onClick={() => saveShippingMutation.mutate()}
            disabled={saveShippingMutation.isPending}
            className="inline-flex items-center gap-2 bg-[#042972] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
          >
            {saveShippingMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{saveShippingMutation.isPending ? 'Saving...' : 'Save Delivery Config'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
              Standard Delivery Fee — Nigeria (₦)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              value={shippingConfig.DELIVERY_FEE}
              onChange={(e) => setShippingConfig((s) => ({ ...s, DELIVERY_FEE: e.target.value }))}
              placeholder="e.g. 3500"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm font-bold text-[#111111] outline-none focus:border-[#042972]"
            />
            <p className="text-[11px] text-gray-500">
              Applied to domestic Nigeria orders at checkout (unless a free delivery threshold below is enabled and met).
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
              International Delivery Fee (₦) (Optional)
            </label>
            <input
              type="number"
              min="0"
              step="500"
              value={shippingConfig.INTERNATIONAL_DELIVERY_FEE}
              onChange={(e) =>
                setShippingConfig((s) => ({ ...s, INTERNATIONAL_DELIVERY_FEE: e.target.value }))
              }
              placeholder="e.g. 25000"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm font-bold text-[#111111] outline-none focus:border-[#042972]"
            />
            <p className="text-[11px] text-gray-500">
              Applied to orders shipped outside Nigeria. Leave as 0 to use the Standard Delivery Fee.
            </p>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
              Delivery Estimate Label (Optional)
            </label>
            <input
              type="text"
              value={shippingConfig.DELIVERY_ESTIMATE_TEXT}
              onChange={(e) => setShippingConfig((s) => ({ ...s, DELIVERY_ESTIMATE_TEXT: e.target.value }))}
              placeholder="e.g. 2–5 business days (Nigeria) · 7–14 days (International)"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#111111] outline-none focus:border-[#042972]"
            />
            <p className="text-[11px] text-gray-500">
              Leave empty to avoid displaying an estimated timeframe on product pages and checkout.
            </p>
          </div>
        </div>

        {/* Optional Free Delivery Toggle */}
        <div className="p-5 border-2 border-gray-200 rounded-lg bg-gray-50/70 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-tight text-[#111111]">
                Free Delivery Threshold Promotion (Nigeria)
              </p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Off by default. Only turn on if FaanKs wishes to waive domestic Nigeria delivery fees above a set order subtotal.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setShippingConfig((s) => ({ ...s, FREE_DELIVERY_ENABLED: !s.FREE_DELIVERY_ENABLED }))
              }
              className={`w-16 h-8 rounded-lg relative transition-all duration-200 border-2 cursor-pointer shrink-0 ${
                shippingConfig.FREE_DELIVERY_ENABLED
                  ? 'bg-[#042972] border-[#042972]'
                  : 'bg-gray-200 border-gray-300'
              }`}
            >
              <div
                className={`absolute top-0.5 w-6 h-6 rounded-md transition-all duration-200 flex items-center justify-center font-black text-[9px] ${
                  shippingConfig.FREE_DELIVERY_ENABLED
                    ? 'right-0.5 bg-[#f6c947] text-[#111111]'
                    : 'left-0.5 bg-white text-gray-500'
                }`}
              >
                {shippingConfig.FREE_DELIVERY_ENABLED ? 'ON' : 'OFF'}
              </div>
            </button>
          </div>

          {shippingConfig.FREE_DELIVERY_ENABLED && (
            <div className="pt-3 border-t border-gray-200 max-w-sm space-y-1.5">
              <label className="block text-[11px] font-black uppercase tracking-wider text-gray-700">
                Minimum Subtotal for Free Delivery (₦)
              </label>
              <input
                type="number"
                min="0"
                step="500"
                value={shippingConfig.FREE_DELIVERY_THRESHOLD}
                onChange={(e) =>
                  setShippingConfig((s) => ({ ...s, FREE_DELIVERY_THRESHOLD: e.target.value }))
                }
                placeholder="e.g. 50000"
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm font-bold text-[#111111] bg-white outline-none focus:border-[#042972]"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const subTabs = [
    { id: 'general', label: 'General & Commission', icon: <Store size={17} /> },
    { id: 'shipping', label: 'Delivery & Shipping', icon: <Truck size={17} /> },
    { id: 'payment', label: 'Payment Architecture', icon: <CreditCard size={17} /> },
    { id: 'notifications', label: 'Alerts & Channels', icon: <Bell size={17} /> },
    { id: 'security', label: 'Account & Security', icon: <Shield size={17} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111111]">
            Platform Administration Settings
          </h1>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">
            Configure system rules, gateway fees, security policies, and communications
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <nav className="bg-white border-2 border-gray-200 shadow-xs rounded-lg p-2 space-y-1.5">
            <div className="px-3 py-2 border-b-2 border-gray-100 mb-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                Configuration Hub
              </span>
            </div>

            {subTabs.map((item) => {
              const active = activeSubTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSubTab(item.id)}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer border-l-4
                    ${active
                      ? 'bg-[#042972] text-[#f6c947] border-[#f6c947] shadow-sm'
                      : 'border-transparent text-gray-600 hover:bg-gray-100 hover:text-[#111111]'}
                  `}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={active ? 'text-[#f6c947]' : 'text-gray-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>

                  <ChevronRight size={13} className={active ? 'text-[#f6c947]' : 'text-gray-400'} />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="lg:col-span-3">
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-200">
            {activeSubTab === 'general' && <GeneralSettings />}
            {activeSubTab === 'shipping' && renderShipping()}
            {activeSubTab === 'payment' && renderPayments()}
            {activeSubTab === 'security' && <Security />}
            {activeSubTab === 'notifications' && renderNotifications()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
