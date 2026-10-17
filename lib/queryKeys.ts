export const queryKeys = {
  // Categories
  categories: {
    all: ['categories'] as const,
    root: () => [...queryKeys.categories.all, 'root'] as const,
    detail: (id: string) => [...queryKeys.categories.all, id] as const,
  },
  // Products
  products: {
    all: ['products'] as const,
    list: (params?: Record<string, any>) => [...queryKeys.products.all, 'list', params ?? {}] as const,
    detail: (id: string) => [...queryKeys.products.all, 'detail', id] as const,
    reviews: (productId: string) => [...queryKeys.products.all, 'reviews', productId] as const,
    seller: (params?: Record<string, any>) => [...queryKeys.products.all, 'seller', params ?? {}] as const,
  },
  // Orders
  orders: {
    all: ['orders'] as const,
    myOrders: (filter?: string) => [...queryKeys.orders.all, 'my-orders', filter ?? 'all'] as const,
    detail: (id: string) => [...queryKeys.orders.all, 'detail', id] as const,
    seller: (params?: Record<string, any>) => [...queryKeys.orders.all, 'seller', params ?? {}] as const,
    admin: (params?: Record<string, any>) => [...queryKeys.orders.all, 'admin', params ?? {}] as const,
  },
  // Stores / Shops
  shops: {
    all: ['shops'] as const,
    list: (params?: Record<string, any>) => [...queryKeys.shops.all, 'list', params ?? {}] as const,
    detail: (id: string) => [...queryKeys.shops.all, 'detail', id] as const,
  },
  // Disputes
  disputes: {
    all: ['disputes'] as const,
    list: (params?: Record<string, any>) => [...queryKeys.disputes.all, 'list', params ?? {}] as const,
    detail: (id: string) => [...queryKeys.disputes.all, 'detail', id] as const,
  },
  // Users / Customers
  users: {
    all: ['users'] as const,
    me: () => [...queryKeys.users.all, 'me'] as const,
    adminCustomers: (params?: Record<string, any>) => [...queryKeys.users.all, 'admin-customers', params ?? {}] as const,
    verifyQueue: () => [...queryKeys.users.all, 'verify-queue'] as const,
  },
  // Notifications
  notifications: {
    all: ['notifications'] as const,
    unreadCount: () => [...queryKeys.notifications.all, 'unread-count'] as const,
  },
  // Blog
  blog: {
    all: ['blog'] as const,
    list: (params?: Record<string, any>) => [...queryKeys.blog.all, 'list', params ?? {}] as const,
    detail: (slug: string) => [...queryKeys.blog.all, 'detail', slug] as const,
  },
  // Dashboard & Analytics
  dashboard: {
    adminStats: () => ['dashboard', 'admin-stats'] as const,
    sellerStats: () => ['dashboard', 'seller-stats'] as const,
  },
  // Settings
  settings: {
    general: () => ['settings', 'general'] as const,
    payment: () => ['settings', 'payment'] as const,
    notifications: () => ['settings', 'notifications'] as const,
    seller: () => ['settings', 'seller'] as const,
  },
} as const;
