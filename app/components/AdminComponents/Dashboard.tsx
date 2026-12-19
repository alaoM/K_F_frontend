"use client"
import React, { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Download,
  Eye,
  Wallet,
  ArrowRight,
  Award,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import { formatCurrency } from '@/helpers/functions';
import StoreSetupWizard from '../Seller/StoreSetupWizard';
import { toast } from 'react-toastify';

const StatCard: React.FC<{
  title: string;
  value: string;
  change?: number | null;
  icon: React.ReactNode;
}> = ({ title, value, change, icon }) => {
  const hasChange = typeof change === 'number';
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="bg-white p-5 rounded-lg border border-gray-200 border-t-4 border-t-[#f6c947] shadow-xs hover:shadow-md transition-all group">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-[#111111] text-[#f6c947] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
          {icon}
        </div>
        {hasChange && (
          <div className={`flex items-center gap-1 text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg ${
            isPositive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
          }`}>
            {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {isPositive ? '+' : ''}{change}%
          </div>
        )}
      </div>
      <h3 className="text-gray-500 text-xs font-black uppercase tracking-wider mb-1">{title}</h3>
      <p className="text-2xl font-black text-[#111111] tracking-tight">{value}</p>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const fetcher = useApi();
  const [days, setDays] = useState<number>(30);

  const isAdmin = user?.role === 'admin';

  const { data: stats, isLoading: loading } = useQuery({
    queryKey: [
      ...(isAdmin ? queryKeys.dashboard.adminStats() : queryKeys.dashboard.sellerStats()),
      days,
    ],
    queryFn: async () => {
      const endpoint = isAdmin
        ? `/api/admin/stats?days=${days}`
        : `/api/sellers/stats?days=${days}`;
      const result = await fetcher(endpoint);
      return result?.data ?? null;
    },
    enabled: Boolean(user),
    staleTime: 60 * 1000,
  });

  const safeStats = {
    revenue: stats?.revenue ?? 0,
    gmv: stats?.gmv ?? 0,
    totalOrders: stats?.totalOrders ?? 0,
    buyers: stats?.users?.buyers ?? 0,
    sellers: stats?.users?.sellers ?? 0,
    totalUsers: stats?.users?.total ?? 0,
    inventory: stats?.inventory ?? 0,
    storeViews: stats?.storeViews ?? 0,
    pendingWithdrawals: stats?.alerts?.pendingWithdrawals ?? 0,
  };

  const chartData: { name: string; sales: number; orders: number }[] = stats?.salesOverTime || [];
  const topProducts: { title: string; totalSold: number; revenue: number }[] = stats?.topProducts || [];

  const handleDownloadReport = () => {
    const lines: string[] = [
      `Metric,Value`,
      `"Period","Last ${days} Days"`,
      `"Total Revenue (NGN)","${safeStats.revenue}"`,
      ...(isAdmin ? [`"GMV (NGN)","${safeStats.gmv}"`] : []),
      `"Total Orders","${safeStats.totalOrders}"`,
      ...(isAdmin
        ? [
            `"Registered Buyers","${safeStats.buyers}"`,
            `"Verified Sellers","${safeStats.sellers}"`,
            `"Pending Withdrawals","${safeStats.pendingWithdrawals}"`,
          ]
        : [`"Store Views","${safeStats.storeViews}"`]),
      `"Active Inventory","${safeStats.inventory}"`,
      '',
      'Date,Sales (NGN),Orders',
      ...chartData.map((row) => `"${row.name}","${row.sales}","${row.orders}"`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${isAdmin ? 'platform' : 'seller'}-analytics-${days}d-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Analytics report downloaded');
  };

  if (user?.role === 'seller' && !user.hasCreatedStore) {
    return <StoreSetupWizard />;
  }

  return (
    <div className="space-y-8">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b-2 border-gray-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#111111] uppercase tracking-tight flex items-center gap-2">
            <span>Dashboard Overview</span>
            <span className="w-2.5 h-2.5 bg-[#f6c947] inline-block"></span>
          </h1>
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mt-1">
            Welcome back, <span className="text-[#243e6b] font-black">{user?.fullName || 'User'}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="text-xs font-black uppercase tracking-wider border-2 border-gray-300 rounded-lg px-3 py-2 outline-none bg-white text-[#111111] focus:border-[#111111] cursor-pointer"
          >
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
            <option value={365}>Last 12 Months</option>
          </select>

          <button
            onClick={handleDownloadReport}
            disabled={loading}
            className="bg-[#f6c947] hover:bg-[#111111] text-[#111111] hover:text-[#f6c947] font-black text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg transition-all flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Download size={15} />
            <span>Download Report</span>
          </button>
        </div>
      </div>

      {/* Pending Withdrawals Alert for Admins */}
      {isAdmin && safeStats.pendingWithdrawals > 0 && (
        <div className="bg-amber-50 border-2 border-amber-400 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#111111] text-[#f6c947] flex items-center justify-center shrink-0">
              <Wallet size={18} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#111111]">
                {safeStats.pendingWithdrawals} Pending Seller Withdrawal Request{safeStats.pendingWithdrawals > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-amber-900">
                Review and authorize pending merchant payouts.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/withdrawals"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] text-xs font-black uppercase tracking-wider transition-colors"
          >
            <span>Manage Payouts</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-48 bg-white border border-gray-200 rounded-lg">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-gray-500">
            <div className="w-4 h-4 border-2 border-[#f6c947] border-t-transparent animate-spin"></div>
            <span>Loading Statistics...</span>
          </div>
        </div>
      ) : (
        <>
          {/* Stat Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              title={isAdmin ? 'Platform Commission Revenue' : 'Total Revenue'}
              value={formatCurrency(safeStats.revenue)}
              change={stats?.growth?.revenue}
              icon={<DollarSign size={20} />}
            />

            {isAdmin && (
              <StatCard
                title="GMV (Gross Volume)"
                value={formatCurrency(safeStats.gmv)}
                change={stats?.growth?.gmv}
                icon={<DollarSign size={20} />}
              />
            )}

            <StatCard
              title="Total Orders"
              value={safeStats.totalOrders.toLocaleString()}
              change={stats?.growth?.orders}
              icon={<ShoppingCart size={20} />}
            />

            {isAdmin ? (
              <>
                <StatCard
                  title="Registered Buyers"
                  value={safeStats.buyers.toLocaleString()}
                  icon={<Users size={20} />}
                />

                <StatCard
                  title="Verified Sellers"
                  value={safeStats.sellers.toLocaleString()}
                  icon={<Users size={20} />}
                />
              </>
            ) : (
              <StatCard
                title="Store Product Views"
                value={safeStats.storeViews.toLocaleString()}
                icon={<Eye size={20} />}
              />
            )}

            <StatCard
              title="Active Inventory"
              value={safeStats.inventory.toLocaleString()}
              icon={<Package size={20} />}
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Growth Area Chart */}
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="font-black text-xs uppercase tracking-wider text-[#111111]">
                    {isAdmin ? 'GMV Sales Trend' : 'Revenue Growth'}
                  </h3>
                  <p className="text-[11px] text-gray-400 font-medium">
                    Daily paid sales volume over the last {days} days
                  </p>
                </div>
              </div>
              <div className="h-[280px]">
                {chartData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs font-bold uppercase tracking-wider text-gray-400 border border-dashed border-gray-200">
                    No paid sales recorded in the last {days} days
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#243e6b" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#243e6b" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 600 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 600 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111111', border: '1px solid #333', borderRadius: '0px', color: '#fff', fontSize: '12px', fontWeight: 700 }}
                        itemStyle={{ color: '#f6c947' }}
                      />
                      <Area type="monotone" dataKey="sales" stroke="#243e6b" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Order Statistics Bar Chart */}
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="font-black text-xs uppercase tracking-wider text-[#111111]">Order Volume</h3>
                  <p className="text-[11px] text-gray-400 font-medium">
                    Daily paid order count over the last {days} days
                  </p>
                </div>
              </div>
              <div className="h-[280px]">
                {chartData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs font-bold uppercase tracking-wider text-gray-400 border border-dashed border-gray-200">
                    No orders recorded in the last {days} days
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 600 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 600 }} />
                      <Tooltip
                        cursor={{ fill: '#f3f4f6' }}
                        contentStyle={{ backgroundColor: '#111111', border: '1px solid #333', borderRadius: '0px', color: '#fff', fontSize: '12px', fontWeight: 700 }}
                        itemStyle={{ color: '#f6c947' }}
                      />
                      <Bar dataKey="orders" fill="#f6c947" radius={[0, 0, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Seller Top Performing Products */}
          {!isAdmin && (
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                <Award size={18} className="text-[#f6c947]" />
                <div>
                  <h3 className="font-black text-xs uppercase tracking-wider text-[#111111]">
                    Top Performing Products
                  </h3>
                  <p className="text-[11px] text-gray-400 font-medium">
                    Highest grossing items across paid orders
                  </p>
                </div>
              </div>

              {topProducts.length === 0 ? (
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 py-6 text-center">
                  No product sales data yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-200 text-[10px] font-black uppercase tracking-wider text-gray-500">
                        <th className="py-2.5">Product</th>
                        <th className="py-2.5 text-center">Units Sold</th>
                        <th className="py-2.5 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {topProducts.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="py-3 font-bold text-[#111111]">{item.title}</td>
                          <td className="py-3 text-center font-semibold text-gray-600">{item.totalSold}</td>
                          <td className="py-3 text-right font-black text-[#111111]">
                            {formatCurrency(item.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
