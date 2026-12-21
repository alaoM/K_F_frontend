import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WishlistItem {
  id: string;
  title: string;
  price: number;
  primaryImage: string;
  material?: string;
  sellerId?: string;
  businessName?: string;
  stock?: number;
}

interface WishlistStore {
  items: WishlistItem[];
  toggleItem: (product: any) => boolean; // returns true if added, false if removed
  removeItem: (productId: string) => void;
  clearWishlist: () => void;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      toggleItem: (product: any) => {
        if (!product?.id) return false;
        const exists = get().items.some((item) => item.id === product.id);
        if (exists) {
          set((state) => ({
            items: state.items.filter((item) => item.id !== product.id),
          }));
          return false;
        }

        const newItem: WishlistItem = {
          id: product.id,
          title: product.title || 'Product',
          price: Number(product.price || 0),
          primaryImage: product.primaryImage || '/placeholder.png',
          material: product.material,
          sellerId: product.seller?.id || product.sellerProfileId || '',
          businessName: product.seller?.businessName || product.businessName || 'FaanKs Merchant',
          stock: typeof product.stock === 'number' ? product.stock : undefined,
        };

        set((state) => ({
          items: [newItem, ...state.items],
        }));
        return true;
      },

      removeItem: (productId: string) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));
      },

      clearWishlist: () => set({ items: [] }),

      isWishlisted: (productId: string) => {
        return get().items.some((item) => item.id === productId);
      },
    }),
    {
      name: 'faanks-wishlist',
    }
  )
);
