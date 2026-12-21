"use client"
import { Facebook, Twitter, Instagram, Youtube, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { toast } from "react-toastify";
import { useMutation } from "@tanstack/react-query";

export default function Footer() {
    const [email, setEmail] = useState("");

    const recentPosts = [
        { title: "Future of Sustainable Fashion", slug: "future-of-sustainable-fashion", date: "May 16, 2026" },
        { title: "Summer Trends 2026", slug: "summer-trends-2026", date: "May 14, 2026" },
    ];

    const subscribeMutation = useMutation({
        mutationFn: async (emailToSub: string) => {
            const res = await fetch('/api/newsletter/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: emailToSub })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Subscription failed");
            return data;
        },
        onSuccess: () => {
            toast.success("Subscribed successfully!");
            setEmail("");
        },
        onError: (err: any) => {
            toast.error(err.message || "An error occurred. Please try again.");
        },
    });

    const isSubmitting = subscribeMutation.isPending;

    const handleSubscribe = () => {
        if (!email) return toast.error("Please enter an email address");
        subscribeMutation.mutate(email);
    };

    return (
        <footer className="bg-[#042972] text-white border-t border-white/10 font-sans">
            {/* Newsletter Bar */}
            <div className="border-b border-white/15 bg-[#063285]">
                <div className="container mx-auto px-4 py-12 flex flex-col lg:flex-row items-center justify-between gap-6">
                    <div className="text-center lg:text-left">
                        <h3 className="text-xl md:text-2xl font-black uppercase tracking-[0.2em] text-[#f6c947]">
                            Join Our Newsletter
                        </h3>
                        <p className="text-blue-100 mt-1 text-xs uppercase tracking-widest font-bold">
                            Get exclusive style drops and first-order deals
                        </p>
                    </div>

                    <div className="w-full max-w-xl">
                        <div className="flex border border-white/25 focus-within:border-[#f6c947] transition-colors rounded-full overflow-hidden bg-[#042972] p-1">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email address..."
                                className="flex-1 px-5 py-2.5 outline-none text-xs font-medium bg-transparent text-white placeholder-blue-200/70"
                                disabled={isSubmitting}
                            />
                            <button
                                onClick={handleSubscribe}
                                disabled={isSubmitting}
                                className="bg-[#f6c947] text-[#111111] px-7 py-2.5 uppercase text-xs font-black tracking-[0.2em] hover:bg-white transition-colors disabled:opacity-50 rounded-full cursor-pointer"
                            >
                                {isSubmitting ? "..." : "Subscribe"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Middle Footer */}
            <div className="container mx-auto px-4 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                    {/* Logo & Follow Us (High-visibility light badge on dark footer) */}
                    <div className="space-y-6">
                        <Link
                            href="/"
                            className="inline-flex items-center bg-white/95 px-4 py-2 rounded-xl shadow-md hover:opacity-95 transition-opacity"
                        >
                            <Image
                                src="/logo.png"
                                alt="FaanKs Logo"
                                width={190}
                                height={66}
                                className="object-contain h-11 w-auto"
                            />
                        </Link>
                        <p className="text-blue-100 text-xs leading-relaxed font-normal">
                            FaanKs is a premier fashion and lifestyle marketplace connecting shoppers with curated collections from verified storefronts and escrow-protected checkout.
                        </p>
                        <div className="space-y-3">
                            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#f6c947]">Follow Us</h4>
                            <div className="flex gap-2">
                                <SocialIcon icon={<Facebook size={14} />} label="Facebook" />
                                <SocialIcon icon={<Twitter size={14} />} label="Twitter" />
                                <SocialIcon icon={<Instagram size={14} />} label="Instagram" />
                                <SocialIcon icon={<Youtube size={14} />} label="YouTube" />
                            </div>
                        </div>
                    </div>

                    {/* Shop Links */}
                    <div className="lg:pl-6">
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#f6c947] mb-6">Shop</h4>
                        <ul className="space-y-3">
                            <li><FooterLink label="All Collections" href="/collections" /></li>
                            <li><FooterLink label="Verified Stores" href="/shops" /></li>
                            <li><FooterLink label="Shopping Cart" href="/cart" /></li>
                            <li><FooterLink label="Track My Orders" href="/orders" /></li>
                            <li><FooterLink label="Fashion Blog" href="/blog" /></li>
                        </ul>
                    </div>

                    {/* Company & Help Links (Moved from Navbar) */}
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#f6c947] mb-6">Company &amp; Support</h4>
                        <ul className="space-y-3">
                            <li><FooterLink label="Sell on FaanKs" href="/onboarding/become-a-seller" /></li>
                            <li><FooterLink label="About Us" href="/about" /></li>
                            <li><FooterLink label="Contact Us" href="/contact" /></li>
                            <li><FooterLink label="Dispute Center" href="/disputes" /></li>
                            <li><FooterLink label="Privacy Policy" href="/privacy" /></li>
                            <li><FooterLink label="Terms & Conditions" href="/terms" /></li>
                        </ul>
                    </div>

                    {/* Blogpost Section */}
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#f6c947] mb-6">Latest from Blog</h4>
                        <div className="space-y-4">
                            {recentPosts.map((post, index) => (
                                <Link key={index} href={`/blog/${post.slug}`} className="group block">
                                    <h5 className="text-xs font-bold text-white group-hover:text-[#f6c947] transition-colors line-clamp-2 leading-tight mb-1">
                                        {post.title}
                                    </h5>
                                    <span className="text-[9px] font-bold text-blue-200/80 uppercase tracking-widest">{post.date}</span>
                                </Link>
                            ))}
                            <Link href="/blog" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f6c947] hover:text-white transition-colors pt-1">
                                View All Posts <ArrowRight size={12} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="bg-[#031F56] py-6 border-t border-white/10">
                <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-3 text-blue-200/80 text-[10px] font-bold uppercase tracking-[0.2em]">
                    <p>© {new Date().getFullYear()} FaanKs. All Rights Reserved.</p>
                    <p>Powered by <span className="text-white font-black">Xeeneey</span></p>
                </div>
            </div>
        </footer>
    );
}

function FooterLink({ label, href }: { label: string; href: string }) {
    return (
        <Link href={href} className="text-blue-100 hover:text-[#f6c947] transition-all text-xs font-semibold flex items-center gap-2 group">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f6c947] opacity-0 group-hover:opacity-100 transition-opacity" />
            {label}
        </Link>
    );
}

function SocialIcon({ icon, label }: { icon: React.ReactNode; label: string }) {
    return (
        <a
            href="#"
            aria-label={label}
            className="w-9 h-9 bg-[#063285] hover:bg-[#f6c947] hover:text-[#111111] flex items-center justify-center transition-all text-blue-100 rounded-full border border-white/15"
        >
            {icon}
        </a>
    );
}
