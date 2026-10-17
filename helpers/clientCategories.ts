// Client-side category cache & deduplicator to prevent duplicate network calls
let cachedCategories: any[] | null = null;
let inFlightPromise: Promise<any[]> | null = null;

export async function fetchClientCategories(): Promise<any[]> {
  if (cachedCategories && cachedCategories.length > 0) {
    return cachedCategories;
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    try {
      const res = await fetch('/api/categories');
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const filtered = json.data.filter(
          (c: any) => c.slug !== 'uncategorized' && c.name?.toLowerCase() !== 'uncategorized'
        );
        cachedCategories = filtered;
        return filtered;
      }
      return [];
    } catch (err) {
      console.error('Failed to load categories client-side', err);
      return [];
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}

export function invalidateClientCategories() {
  cachedCategories = null;
  inFlightPromise = null;
}
