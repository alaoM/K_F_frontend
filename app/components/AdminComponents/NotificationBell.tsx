"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Bell, Clock } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

import { useAuth } from '@/context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';

interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

const NotificationBell: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dashboardPath = user?.role === 'admin' ? '/dashboard/admin' : '/dashboard/seller';

  // --- QUERY UNREAD COUNT ---
  const { data: unreadCount = 0 } = useQuery({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: async () => {
      const res = await fetch('/api/notifications/unread-count');
      const data = await res.json();
      return (typeof data?.count === 'number' ? data.count : 0) as number;
    },
    enabled: Boolean(user),
    staleTime: 30 * 1000,
    refetchInterval: 120000,
  });

  // --- QUERY NOTIFICATIONS LIST (When open) ---
  const { data: notifications = [] } = useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: async () => {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      return (Array.isArray(data) ? data : []) as Notification[];
    },
    enabled: Boolean(user) && isOpen,
    staleTime: 15 * 1000,
  });

  // --- REAL-TIME SSE STREAM LISTENER ---
  useEffect(() => {
    if (!user) return;

    let eventSource: EventSource | null = null;

    try {
      eventSource = new EventSource('/api/notifications/stream');

      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (typeof payload.unreadCount === 'number') {
            queryClient.setQueryData(queryKeys.notifications.unreadCount(), payload.unreadCount);
          }
          if (payload.notification) {
            queryClient.setQueryData(queryKeys.notifications.all, (prev: Notification[] | undefined) => [
              payload.notification,
              ...(prev || []).filter(n => n.id !== payload.notification.id)
            ]);
          }
        } catch {
          // ignore parse errors
        }
      };

      eventSource.onerror = () => {
        if (eventSource && eventSource.readyState === EventSource.CLOSED) {
          eventSource.close();
        }
      };
    } catch {
      // Gracefully ignore SSE connection errors
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [user, queryClient]);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --- MARK AS READ MUTATION ---
  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      return id;
    },
    onSuccess: (id) => {
      queryClient.setQueryData(queryKeys.notifications.all, (old: Notification[] | undefined) =>
        (old || []).map(n => n.id === id ? { ...n, isRead: true } : n)
      );
      queryClient.setQueryData(queryKeys.notifications.unreadCount(), (old: number | undefined) =>
        Math.max(0, (old || 1) - 1)
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount() });
    },
  });

  const markAsRead = (id: string) => {
    markAsReadMutation.mutate(id);
  };

  if (!mounted) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-10 h-10 rounded-full bg-[#f6f6f6] border border-gray-200 text-[#111111] hover:bg-[#042972] hover:text-[#f6c947] hover:border-[#111111] transition-all flex items-center justify-center cursor-pointer group"
        aria-label="Notifications"
      >
        <Bell size={18} className="group-hover:rotate-12 transition-transform" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-[#f6c947] text-[#111111] text-[9px] font-black min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border border-[#111111] animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-[200] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header */}
          <div className="p-3.5 bg-[#042972] text-white flex items-center justify-between">
            <h3 className="font-black uppercase text-xs tracking-wider text-white">
              Activity & Notifications
            </h3>
            {unreadCount > 0 && (
              <span className="bg-[#f6c947] text-[#111111] text-[10px] px-2 py-0.5 rounded-lg font-black uppercase tracking-wider">
                {unreadCount} New
              </span>
            )}
          </div>

          {/* List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-gray-100">
            {notifications.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center gap-2.5">
                <Bell size={32} className="text-gray-300" />
                <p className="text-xs font-black text-gray-400 uppercase tracking-wider">
                  No notifications recorded
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={`p-3.5 hover:bg-gray-50 transition-colors relative cursor-pointer group ${!n.isRead ? 'bg-amber-50/40' : ''}`}
                  onClick={() => !n.isRead && markAsRead(n.id)}
                >
                  <div className="flex gap-3 items-start">
                    <div className={`w-2 h-2 rounded-lg mt-1.5 shrink-0 ${!n.isRead ? 'bg-[#f6c947] border border-[#111111]' : 'bg-transparent'}`} />
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <p className="text-xs font-black text-[#111111] leading-tight group-hover:text-[#f6c947] transition-colors uppercase tracking-tight">
                          {n.title}
                        </p>
                        <span className="text-[10px] text-gray-400 font-bold whitespace-nowrap flex items-center gap-1 shrink-0">
                          <Clock size={10} />
                          {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 font-medium leading-relaxed">
                        {n.message}
                      </p>
                      {n.link && (
                        <Link 
                          href={n.link}
                          className="text-[10px] font-black text-[#111111] uppercase tracking-wider hover:underline pt-1 block"
                        >
                          View Details →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t-2 border-gray-200 bg-gray-50 text-center">
            <Link 
              href={`${dashboardPath}/notifications`} 
              className="text-[11px] font-black text-[#111111] uppercase tracking-wider hover:text-[#f6c947] transition-colors block"
              onClick={() => setIsOpen(false)}
            >
              See All Activity →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
