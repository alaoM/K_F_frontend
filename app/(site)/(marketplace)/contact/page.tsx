'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Send, HelpCircle } from 'lucide-react';
import { toast } from 'react-toastify';

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || json.success === false) {
        throw new Error(json.message || 'Could not send message');
      }
      toast.success('Thank you! Your message has been sent to our support team.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) {
      toast.error(err?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 font-sans">
      <div className="container mx-auto px-4 max-w-5xl">
        
        {/* HEADER */}
        <div className="text-center mb-10">
          <span className="text-[#f6c947] text-xs font-bold uppercase tracking-[0.4em] mb-2 block">Customer Support</span>
          <h1 className="text-3xl md:text-4xl font-black text-[#222222] uppercase tracking-tight">Contact Us & Help Center</h1>
          <p className="text-xs text-gray-500 max-w-lg mx-auto mt-2 font-medium">
            Have questions about your order, seller onboarding, or platform support? Send us a message and our team will get back to you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* INFO SIDEBAR */}
          <div className="md:col-span-4 bg-[#042972] text-white p-8 rounded-xl flex flex-col justify-between space-y-8">
            <div>
              <h2 className="text-lg font-black uppercase tracking-wider mb-6 text-[#f6c947]">FaanKs Hub</h2>
              
              <div className="space-y-6 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-[#f6c947] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-white">Address</h4>
                    <p className="text-blue-100/85 mt-0.5">Fashion District, Victoria Island, Lagos, Nigeria</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={18} className="text-[#f6c947] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-white">Phone</h4>
                    <p className="text-blue-100/85 mt-0.5">+234 (0) 800 357 8673</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail size={18} className="text-[#f6c947] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold uppercase tracking-wider text-white">Email</h4>
                    <p className="text-blue-100/85 mt-0.5">support@faanks.com</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/15 text-[11px] text-blue-200/80 font-bold uppercase tracking-widest">
              Available 24/7 Monday - Saturday
            </div>
          </div>

          {/* CONTACT FORM */}
          <div className="md:col-span-8 bg-white border border-gray-200 p-8 rounded-xl">
            <h2 className="text-lg font-black uppercase tracking-wider text-[#222222] mb-6">Send A Message</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your name"
                    className="w-full border border-gray-300 rounded-lg p-3 text-xs outline-none focus:border-[#222222] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter your email"
                    className="w-full border border-gray-300 rounded-lg p-3 text-xs outline-none focus:border-[#222222] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Order Inquiry / Support Request"
                  className="w-full border border-gray-300 rounded-lg p-3 text-xs outline-none focus:border-[#222222] transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">Message *</label>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your request or question in detail..."
                  className="w-full border border-gray-300 rounded-lg p-3 text-xs outline-none focus:border-[#222222] transition-colors h-32 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="bg-[#042972] hover:bg-[#f6c947] hover:text-[#222222] text-white px-8 py-3.5 text-xs font-black uppercase tracking-[0.2em] transition-colors rounded-lg flex items-center gap-2"
              >
                <Send size={14} /> {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
