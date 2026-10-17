// In-memory server cache for categories to prevent 429 Too Many Requests
let cachedCategories: any[] | null = null;
let cacheExpiry: number = 0;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes TTL

export function getCachedCategories(): any[] | null {
  if (cachedCategories && Date.now() < cacheExpiry) {
    return cachedCategories;
  }
  return null;
}

export function getStaleCategories(): any[] | null {
  return cachedCategories;
}

export function setCachedCategories(data: any[]) {
  cachedCategories = data;
  cacheExpiry = Date.now() + CACHE_TTL_MS;
}

export function invalidateCategoriesCache() {
  cachedCategories = null;
  cacheExpiry = 0;
}
