'use client';

export const dynamic = 'force-dynamic';
import React, { useState } from 'react';
import { Mail, Search, Download, CheckCircle2, XCircle } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';

interface Subscriber {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export default function AdminNewsletterPage() {
  const fetcher = useApi();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'unsubscribed'>('all');

  const { data: subscribers = [], isLoading } = useQuery({
    queryKey: ['admin', 'newsletter'],
    queryFn: async () => {
      const res = await fetcher('/api/admin/newsletter');
      return (res?.data || []) as Subscriber[];
    },
    staleTime: 30 * 1000,
  });

  const filtered = subscribers.filter((sub) => {
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? sub.isActive : !sub.isActive);
    const matchesSearch = !search.trim() || sub.email.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      toast.info('No subscribers to export');
      return;
    }
    const rows = [
      'Email,Status,Subscribed At',
      ...filtered.map(
        (s) =>
          `"${s.email.replace(/"/g, '""')}","${s.isActive ? 'active' : 'unsubscribed'}","${new Date(s.createdAt).toISOString()}"`
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111111] flex items-center gap-2">
            <Mail size={22} className="text-[#f6c947]" />
            <span>Newsletter Subscribers</span>
          </h1>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">
            {subscribers.filter((s) => s.isActive).length} active · {subscribers.length} total subscribers
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="flex items-center gap-2 border-2 border-[#111111] bg-white text-[#111111] px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-all cursor-pointer"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <div className="bg-white border-2 border-gray-200 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email address..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-xs font-medium outline-none focus:border-[#111111]"
          />
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>

        <div className="flex gap-2">
          {(['all', 'active', 'unsubscribed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 text-xs font-black uppercase tracking-wider border cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#111111] text-[#f6c947] border-[#111111]'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border-2 border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-50 text-[11px] font-black uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">Email Address</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Subscribed Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-gray-400 font-bold uppercase tracking-wider">
                    Loading subscribers...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-gray-400 font-bold uppercase tracking-wider">
                    No subscribers found.
                  </td>
                </tr>
              ) : (
                filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-bold text-[#111111]">{sub.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[10px] font-black uppercase ${
                          sub.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-gray-100 text-gray-600 border-gray-300'
                        }`}
                      >
                        {sub.isActive ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                        {sub.isActive ? 'Active' : 'Unsubscribed'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-500 font-medium">
                      {new Date(sub.createdAt).toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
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
