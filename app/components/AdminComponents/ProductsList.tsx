'use client';

import React, { useMemo, useState } from 'react';
import { Edit, Trash2, Plus, ExternalLink, EyeOff, Eye } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import { useDebounce } from '@/hooks/debounceHook';
import { useCategories, Category } from '@/hooks/useCategories';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import Image from 'next/image';
import Link from 'next/link';
import BulkUpload from './BulkUpload';
import ConfirmModal from '../ConfirmModal';

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;

  primaryImage: string;
  otherImages: string[];

  averageRating: number;
  reviewCount: number;
  views: number;

  isOrganic: boolean;
  isVerifiedVendor: boolean;

  category: string;
  categoryId?: string;
  status: string;
  rawStatus?: string;
  rawCategory?: any;
  seller?: {
    id: string;
    businessName: string;
    storeSlug?: string;
  };

  createdAt: string;
  updatedAt: string;

  name: string;
  image: string;
}

const ITEMS_PER_PAGE = 10;

const normalizeStatus = (status: string) => {
  switch (status) {
    case 'published':
      return 'Active';
    case 'draft':
      return 'Draft';
    case 'out_of_stock':
      return 'Out of Stock';
    case 'archived':
      return 'Archived';
    case 'suspended':
      return 'Suspended';
    default:
      return status;
  }
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'Active':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-black';
    case 'Draft':
      return 'bg-gray-100 text-gray-800 border border-gray-300 font-black';
    case 'Out of Stock':
    case 'Suspended':
      return 'bg-rose-100 text-rose-800 border border-rose-300 font-black';
    default:
      return 'bg-gray-100 text-gray-700 border border-gray-200 font-black';
  }
};

const mapProduct = (p: any): Product => ({
  ...p,
  rawStatus: p.status,
  categoryId: p.categoryId || p.category?.id,
  rawCategory: p.category,
  name: p.title,
  image: p.primaryImage,
  category: p.category?.name || 'N/A',
  status: normalizeStatus(p.status),
});

function flattenCategories(cats: Category[], depth = 0): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = [];
  for (const cat of cats) {
    out.push({ id: cat.id, label: `${'— '.repeat(depth)}${cat.name}` });
    if (Array.isArray(cat.children) && cat.children.length > 0) {
      out.push(...flattenCategories(cat.children, depth + 1));
    }
  }
  return out;
}

const ProductList: React.FC<{
  onAddProduct: () => void;
  onEditProduct: (product: Product) => void;
}> = ({ onAddProduct, onEditProduct }) => {
  const { user } = useAuth();
  const fetcher = useApi();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [page, setPage] = useState(1);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [archiveConfirmId, setArchiveConfirmId] = useState<string | null>(null);

  const { data: categories = [] } = useCategories();
  const flatCategories = useMemo(() => flattenCategories(categories), [categories]);

  const offset = (page - 1) * ITEMS_PER_PAGE;

  const { data: productData, isLoading: loading, refetch } = useQuery({
    queryKey: [
      ...queryKeys.products.seller({
        limit: ITEMS_PER_PAGE,
        offset,
        search: debouncedSearch,
        category: categoryFilter,
        status: statusFilter,
      }),
      isAdmin ? 'admin-all' : 'seller-own',
    ],
    queryFn: async () => {
      const qs = new URLSearchParams({
        limit: String(ITEMS_PER_PAGE),
        offset: String(offset),
      });
      if (debouncedSearch) qs.set('search', debouncedSearch);
      if (categoryFilter) qs.set('category', categoryFilter);
      if (statusFilter) qs.set('status', statusFilter);

      const endpoint = isAdmin
        ? `/api/admin/products?${qs.toString()}`
        : `/api/products/seller-products?${qs.toString()}`;

      const res = await fetcher(endpoint);
      const data = res?.data;
      return {
        products: (data?.data || []).map(mapProduct),
        total: (data?.total || 0) as number,
      };
    },
    enabled: Boolean(user),
    staleTime: 30 * 1000,
  });

  const products: Product[] = productData?.products || [];
  const total: number = productData?.total || 0;

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await fetcher(`/api/products/${id}`, { method: 'DELETE' });
      return id;
    },
    onSuccess: () => {
      toast.success('Product archived');
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to archive product');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, nextStatus }: { id: string; nextStatus: string }) => {
      await fetcher(`/api/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
    },
    onSuccess: (_, { nextStatus }) => {
      toast.success(`Product status updated to ${normalizeStatus(nextStatus)}`);
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to update product status');
    },
  });

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#111111]">
            {isAdmin ? 'Platform Products Catalog' : 'Products'}
          </h1>
          <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold mt-1">
            {isAdmin
              ? 'Moderate and manage all seller listings across the marketplace'
              : 'Manage your inventory and live product catalog'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setIsBulkUploading(true)}
            className="flex items-center gap-2 bg-white text-[#111111] border-2 border-[#111111] font-black uppercase text-xs tracking-wider px-5 py-2.5 rounded-lg hover:bg-[#042972] hover:text-white transition-all duration-200 cursor-pointer"
          >
            Bulk Upload
          </button>
          <button
            onClick={onAddProduct}
            className="flex items-center gap-2 bg-[#f6c947] text-[#111111] border-2 border-[#f6c947] font-black uppercase text-xs tracking-wider px-5 py-2.5 rounded-lg hover:bg-[#042972] hover:text-[#f6c947] hover:border-[#111111] transition-all duration-200 shadow-sm cursor-pointer"
          >
            <Plus size={16} />
            Add Product
          </button>
        </div>
      </div>

      {/* TABLE CONTAINER */}
      <div className="bg-white rounded-lg border border-gray-300 shadow-sm overflow-hidden">
        {/* TOP BAR */}
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder={isAdmin ? 'Search products or sellers...' : 'Search products...'}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-semibold focus:border-[#111111] outline-none bg-white w-56"
            />

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-wider text-gray-700 bg-white outline-none focus:border-[#111111] max-w-[200px]"
            >
              <option value="">All Categories</option>
              {flatCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-wider text-gray-700 bg-white outline-none focus:border-[#111111]"
            >
              <option value="">Status: All</option>
              <option value="published">Active (Published)</option>
              <option value="draft">Draft</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="suspended">Suspended</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <p className="text-xs font-black uppercase tracking-wider text-gray-500">
            Showing {products.length} of {total} products
          </p>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-100 text-[11px] uppercase tracking-wider text-[#111111] font-black">
                <th className="px-6 py-3.5">Product</th>
                {isAdmin && <th className="px-6 py-3.5">Seller</th>}
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Price</th>
                <th className="px-6 py-3.5">Stock</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="px-6 py-12 text-center text-gray-400 text-xs uppercase font-bold tracking-wider">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="px-6 py-12 text-center text-gray-500 text-xs uppercase font-bold tracking-wider">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const isPublished = product.rawStatus === 'published';
                  return (
                    <tr key={product.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
                            <Image
                              src={product.image || '/placeholder.png'}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>

                          <div>
                            <p className="font-bold text-[#111111] text-sm">{product.name}</p>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              ID: #{product.id.slice(0, 6)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {isAdmin && (
                        <td className="px-6 py-4 text-xs font-bold text-gray-700">
                          {product.seller?.businessName || 'Platform Store'}
                        </td>
                      )}

                      <td className="px-6 py-4 text-xs font-semibold text-gray-700">{product.category}</td>

                      <td className="px-6 py-4 font-black text-[#111111] text-sm">
                        ₦{Number(product.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`text-xs font-bold ${product.stock === 0 ? 'text-rose-600' : 'text-gray-700'}`}>
                          {product.stock} in stock
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider ${getStatusStyle(product.status)}`}>
                          {product.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          <Link
                            href={`/products/${product.id}`}
                            target="_blank"
                            title="View Live Product"
                            className="p-2 text-slate-700 hover:text-white bg-white hover:bg-[#042972] border border-gray-300 rounded-lg transition-all duration-150 shadow-sm"
                          >
                            <ExternalLink size={14} />
                          </Link>

                          <button
                            onClick={() =>
                              toggleStatusMutation.mutate({
                                id: product.id,
                                nextStatus: isPublished ? (isAdmin ? 'suspended' : 'draft') : 'published',
                              })
                            }
                            disabled={toggleStatusMutation.isPending}
                            title={isPublished ? (isAdmin ? 'Suspend product' : 'Move to draft') : 'Publish product'}
                            className="p-2 text-slate-700 hover:text-white bg-white hover:bg-[#042972] border border-gray-300 rounded-lg transition-all duration-150 shadow-sm cursor-pointer disabled:opacity-40"
                          >
                            {isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>

                          <button
                            onClick={() => onEditProduct(product)}
                            title="Edit product"
                            className="p-2 text-slate-700 hover:text-white bg-white hover:bg-[#042972] border border-gray-300 rounded-lg transition-all duration-150 shadow-sm cursor-pointer"
                          >
                            <Edit size={14} />
                          </button>

                          <button
                            onClick={() => setArchiveConfirmId(product.id)}
                            title="Archive product"
                            className="p-2 text-rose-600 hover:text-white bg-white hover:bg-rose-600 border border-rose-300 rounded-lg transition-all duration-150 shadow-sm cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Page {page} of {Math.max(1, Math.ceil(total / ITEMS_PER_PAGE))}
          </span>

          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-xs font-black uppercase tracking-wider bg-white hover:bg-[#042972] hover:text-[#f6c947] disabled:opacity-40 transition-all cursor-pointer"
            >
              Previous
            </button>

            <button
              disabled={page * ITEMS_PER_PAGE >= total}
              onClick={() => setPage((p) => p + 1)}
              className="border border-gray-300 rounded-lg px-3 py-1 text-xs font-black uppercase tracking-wider bg-white hover:bg-[#042972] hover:text-[#f6c947] disabled:opacity-40 transition-all cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {isBulkUploading && (
        <BulkUpload
          onClose={() => setIsBulkUploading(false)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
            refetch();
          }}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(archiveConfirmId)}
        onClose={() => setArchiveConfirmId(null)}
        onConfirm={async () => {
          if (archiveConfirmId) {
            try {
              await deleteMutation.mutateAsync(archiveConfirmId);
            } catch {
              // Error toast handled by deleteMutation.onError
            }
          }
        }}
        isLoading={deleteMutation.isPending}
        title="Archive Product"
        message="Are you sure you want to archive this product? Archived products will no longer be visible on the public marketplace."
        confirmText="Archive Product"
        variant="warning"
      />
    </div>
  );
};

export default ProductList;
