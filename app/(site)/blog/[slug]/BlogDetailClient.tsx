"use client"

import React, { useEffect, useState } from 'react';
import { User, MessageSquare, Facebook, Twitter, Linkedin, Link2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { formatDate } from '@/helpers/functions';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';

/**
 * Strips executable tags, inline event handlers, and javascript: URIs before rendering blog HTML.
 */
function sanitizeHtml(dirty: string): string {
    if (!dirty) return '';
    return dirty
        .replace(/<\s*(script|iframe|object|embed|style|link|meta)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
        .replace(/<\s*(script|iframe|object|embed|link|meta)[^>]*\/?>/gi, '')
        .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/(href|src)\s*=\s*(['"])\s*javascript:[^'"]*\2/gi, '$1="#"');
}

export default function BlogDetailClient() {
    const { slug } = useParams();
    const { user } = useAuth();
    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [recentPosts, setRecentPosts] = useState<any[]>([]);
    const [topicCounts, setTopicCounts] = useState<{ name: string; count: number }[]>([]);

    const [commentData, setCommentData] = useState({
        name: '',
        email: '',
        content: ''
    });
    const [submittingComment, setSubmittingComment] = useState(false);

    useEffect(() => {
        if (user) {
            setCommentData(prev => ({
                ...prev,
                name: user.fullName || '',
                email: user.email || ''
            }));
        }
    }, [user]);

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commentData.name || !commentData.email || !commentData.content) {
            return toast.error("Please fill in all required fields");
        }

        setSubmittingComment(true);
        try {
            const res = await fetch(`/api/blog/slug/${slug}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(commentData)
            });
            const data = await res.json();
            if (res.ok) {
                toast.success("Comment submitted successfully!");
                if (post) {
                    const newComment = {
                        ...data,
                        createdAt: new Date().toISOString()
                    };
                    setPost({
                        ...post,
                        comments: [newComment, ...(post.comments || [])]
                    });
                }
                setCommentData(prev => ({ ...prev, content: '' }));
            } else {
                toast.error(data.message || "Failed to submit comment");
            }
        } catch {
            toast.error("An error occurred. Please try again.");
        } finally {
            setSubmittingComment(false);
        }
    };

    const handleShare = (platform: 'facebook' | 'twitter' | 'linkedin' | 'copy') => {
        if (typeof window === 'undefined') return;
        const url = window.location.href;
        const title = post?.title || 'Blog Post';

        if (platform === 'copy') {
            navigator.clipboard?.writeText(url).then(
                () => toast.success('Article link copied to clipboard'),
                () => toast.error('Could not copy link')
            );
            return;
        }

        const shareUrls: Record<'facebook' | 'twitter' | 'linkedin', string> = {
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
            twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
            linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        };

        window.open(shareUrls[platform], '_blank', 'noopener,noreferrer,width=640,height=520');
    };

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/blog/slug/${slug}`);
                if (res.ok) {
                    const raw = await res.json();
                    const data = raw?.data ?? raw;
                    if (data && data.title) {
                        setPost({
                            title: data.title,
                            author: data.author?.fullName || 'Editorial Team',
                            date: formatDate(data.createdAt),
                            comments: Array.isArray(data.comments) ? data.comments : [],
                            image: data.featuredImage || "/placeholder.png",
                            content: sanitizeHtml(data.content || ''),
                            tags: Array.isArray(data.tags) ? data.tags : []
                        });
                    } else {
                        setPost(null);
                    }
                } else {
                    setPost(null);
                }

                const recentRes = await fetch('/api/blog');
                if (recentRes.ok) {
                    const recentData = await recentRes.json();
                    const list = Array.isArray(recentData) ? recentData : recentData.data || [];
                    const mappedRecent = list
                        .filter((p: any) => p.slug !== slug)
                        .map((p: any) => ({
                            title: p.title,
                            slug: p.slug,
                            date: formatDate(p.createdAt),
                            image: p.featuredImage || "/placeholder.png"
                        }));
                    setRecentPosts(mappedRecent.slice(0, 3));

                    // Build dynamic topic counts from real post tags
                    const tagMap = new Map<string, number>();
                    for (const p of list) {
                        if (Array.isArray(p.tags)) {
                            for (const tag of p.tags) {
                                const trimmed = String(tag).trim();
                                if (trimmed) tagMap.set(trimmed, (tagMap.get(trimmed) || 0) + 1);
                            }
                        }
                    }
                    setTopicCounts(
                        Array.from(tagMap.entries())
                            .map(([name, count]) => ({ name, count }))
                            .sort((a, b) => b.count - a.count)
                            .slice(0, 8)
                    );
                }
            } catch (err) {
                console.error(err);
                setPost(null);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-gray-100 border-t-[#f6c947] rounded-full animate-spin" />
            </div>
        );
    }

    if (!post) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4 px-4 text-center">
                <h1 className="text-2xl font-black text-[#111111] uppercase tracking-tight">Article Not Found</h1>
                <p className="text-xs text-gray-500 max-w-md">
                    The blog post you are looking for may have been removed or the URL is incorrect.
                </p>
                <Link
                    href="/blog"
                    className="bg-[#111111] text-[#f6c947] hover:bg-[#f6c947] hover:text-[#111111] px-6 py-3 font-black uppercase tracking-widest text-xs transition-colors"
                >
                    Back to Blog
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-white font-poppins">
            {/* Breadcrumb */}
            <div className="bg-gray-50 py-4 border-b border-gray-100">
                <div className="container mx-auto px-4">
                    <nav className="flex text-xs font-bold uppercase tracking-widest text-gray-400">
                        <Link href="/" className="hover:text-[#f6c947] transition-colors">Home</Link>
                        <span className="mx-2">/</span>
                        <Link href="/blog" className="hover:text-[#f6c947] transition-colors">Blog</Link>
                        <span className="mx-2 text-gray-200">/</span>
                        <span className="text-gray-800 truncate max-w-[200px] md:max-w-none">{post.title}</span>
                    </nav>
                </div>
            </div>

            <div className="container mx-auto px-4 py-16">
                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Main Content */}
                    <div className="lg:w-2/3">
                        <article>
                            {/* Featured Image */}
                            <div className="relative aspect-[16/9] overflow-hidden mb-8 group">
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-500"></div>
                                <div className="absolute top-6 left-6 bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] shadow-sm">
                                    {post.date}
                                </div>
                            </div>

                            {/* Meta Info */}
                            <div className="flex flex-wrap items-center gap-6 mb-6 text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400">
                                <div className="flex items-center gap-2">
                                    <User size={14} className="text-[#f6c947]" />
                                    <span>By {post.author}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MessageSquare size={14} className="text-[#f6c947]" />
                                    <span>{post.comments.length} Comments</span>
                                </div>
                            </div>

                            {/* Title */}
                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-bold text-[#222222] mb-8 leading-tight">
                                {post.title}
                            </h1>

                            {/* Sanitized Content */}
                            <div
                                className="prose prose-lg max-w-none mb-12"
                                dangerouslySetInnerHTML={{ __html: post.content }}
                            />

                            {/* Tags */}
                            {post.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-10 pt-10 border-t border-gray-100">
                                    {post.tags.map((tag: string, index: number) => (
                                        <Link
                                            key={index}
                                            href={`/blog?tag=${encodeURIComponent(tag)}`}
                                            className="px-4 py-1.5 bg-gray-50 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:bg-[#f6c947] hover:text-[#111111] transition-all border border-gray-100"
                                        >
                                            {tag}
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {/* Share */}
                            <div className="flex items-center gap-4 py-8 border-t border-b border-gray-100 mb-12">
                                <span className="text-[11px] font-bold uppercase tracking-widest text-[#222222]">Share:</span>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleShare('facebook')}
                                        aria-label="Share on Facebook"
                                        className="w-10 h-10 flex items-center justify-center border border-gray-100 hover:bg-[#f6c947] hover:text-[#111111] hover:border-[#f6c947] transition-all cursor-pointer"
                                    >
                                        <Facebook size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleShare('twitter')}
                                        aria-label="Share on X/Twitter"
                                        className="w-10 h-10 flex items-center justify-center border border-gray-100 hover:bg-[#f6c947] hover:text-[#111111] hover:border-[#f6c947] transition-all cursor-pointer"
                                    >
                                        <Twitter size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleShare('linkedin')}
                                        aria-label="Share on LinkedIn"
                                        className="w-10 h-10 flex items-center justify-center border border-gray-100 hover:bg-[#f6c947] hover:text-[#111111] hover:border-[#f6c947] transition-all cursor-pointer"
                                    >
                                        <Linkedin size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleShare('copy')}
                                        aria-label="Copy article link"
                                        className="w-10 h-10 flex items-center justify-center border border-gray-100 hover:bg-[#f6c947] hover:text-[#111111] hover:border-[#f6c947] transition-all cursor-pointer"
                                    >
                                        <Link2 size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* Comments Section */}
                            <div className="mb-16">
                                <h3 className="text-xl font-bold uppercase tracking-[0.2em] text-[#222222] mb-10 pb-4 border-b-2 border-gray-100 inline-block">
                                    Comments ({post.comments?.length || 0})
                                </h3>
                                <div className="space-y-8">
                                    {Array.isArray(post.comments) && post.comments.map((comment: any, index: number) => (
                                        <div key={comment.id || index} className="flex gap-6">
                                            <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center text-xl font-bold text-gray-400">
                                                {(comment.name || 'AN').substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-4 mb-2">
                                                    <h4 className="text-sm font-bold uppercase tracking-wider text-[#222222]">{comment.name}</h4>
                                                    <span className="text-[10px] font-bold text-gray-300">{formatDate(comment.createdAt)}</span>
                                                </div>
                                                <p className="text-gray-500 text-sm leading-relaxed">
                                                    {comment.content}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                    {(!post.comments || post.comments.length === 0) && (
                                        <p className="text-gray-400 text-sm italic uppercase tracking-widest font-bold">
                                            No comments yet. Be the first to share your thoughts!
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Comment Form */}
                            <div className="bg-gray-50 p-10 rounded-xl">
                                <h3 className="text-xl font-bold uppercase tracking-[0.2em] text-[#222222] mb-10">Leave a comment</h3>
                                <form className="space-y-6" onSubmit={handleCommentSubmit}>
                                    {!user && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Name *</label>
                                                <input
                                                    type="text"
                                                    className="w-full px-6 py-4 bg-white border border-gray-100 outline-none focus:border-[#f6c947] transition-colors text-sm"
                                                    placeholder="Your Name"
                                                    value={commentData.name}
                                                    onChange={(e) => setCommentData({ ...commentData, name: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Email address *</label>
                                                <input
                                                    type="email"
                                                    className="w-full px-6 py-4 bg-white border border-gray-100 outline-none focus:border-[#f6c947] transition-colors text-sm"
                                                    placeholder="Your Email"
                                                    value={commentData.email}
                                                    onChange={(e) => setCommentData({ ...commentData, email: e.target.value })}
                                                    required
                                                />
                                            </div>
                                        </div>
                                    )}
                                    {user && (
                                        <div className="mb-6">
                                            <p className="text-xs text-gray-500 italic">
                                                Commenting as <span className="font-bold text-[#222222]">{user.fullName || user.email}</span>
                                            </p>
                                        </div>
                                    )}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Message *</label>
                                        <textarea
                                            rows={5}
                                            className="w-full px-6 py-4 bg-white border border-gray-100 outline-none focus:border-[#f6c947] transition-colors text-sm"
                                            placeholder="Your Message"
                                            value={commentData.content}
                                            onChange={(e) => setCommentData({ ...commentData, content: e.target.value })}
                                            required
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={submittingComment}
                                        className="bg-[#222222] text-white px-12 py-4 uppercase text-xs font-bold tracking-[0.25em] hover:bg-[#f6c947] hover:text-[#111111] transition-colors disabled:opacity-50 cursor-pointer"
                                    >
                                        {submittingComment ? "Submitting..." : "Post Comment"}
                                    </button>
                                </form>
                            </div>
                        </article>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:w-1/3">
                        <aside className="sticky top-24 space-y-12">
                            {recentPosts.length > 0 && (
                                <div className="p-8 border border-gray-100 rounded-xl">
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-[#222222] mb-8">Recent Posts</h4>
                                    <div className="space-y-8">
                                        {recentPosts.map((rp, index) => (
                                            <Link key={rp.slug || index} href={`/blog/${rp.slug}`} className="flex gap-4 group cursor-pointer">
                                                <div className="w-20 h-20 overflow-hidden flex-shrink-0">
                                                    <img src={rp.image} alt={rp.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                                </div>
                                                <div className="space-y-1">
                                                    <h5 className="text-[13px] font-bold text-[#222222] leading-tight group-hover:text-[#f6c947] transition-colors line-clamp-2">
                                                        {rp.title}
                                                    </h5>
                                                    <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">{rp.date}</span>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {topicCounts.length > 0 && (
                                <div className="p-8 border border-gray-100 rounded-xl">
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-[#222222] mb-6">Topics</h4>
                                    <ul className="space-y-4">
                                        {topicCounts.map((topic) => (
                                            <li key={topic.name}>
                                                <Link
                                                    href={`/blog?tag=${encodeURIComponent(topic.name)}`}
                                                    className="flex justify-between items-center group"
                                                >
                                                    <span className="text-sm text-gray-500 group-hover:text-[#f6c947] transition-colors">
                                                        {topic.name}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-gray-300">({topic.count})</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </aside>
                    </div>
                </div>
            </div>
        </main>
    );
}
