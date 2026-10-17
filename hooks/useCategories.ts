import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import { useApi } from './useApi';

export interface Category {
  id: string;
  name: string;
  slug?: string;
  icon?: string;
  image?: string;
  parentId?: string | null;
  parent?: any;
  children?: any[];
  level?: number;
  [key: string]: any;
}

export async function fetchCategoriesApi(): Promise<Category[]> {
  const res = await fetch('/api/categories');
  const json = await res.json();
  if (json.success && Array.isArray(json.data)) {
    return json.data.filter(
      (c: any) => c.slug !== 'uncategorized' && c.name?.toLowerCase() !== 'uncategorized'
    );
  }
  return [];
}

export function useCategories(initialData?: Category[]) {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: fetchCategoriesApi,
    initialData: initialData && initialData.length > 0 ? initialData : undefined,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCategoryMutations() {
  const queryClient = useQueryClient();
  const fetcher = useApi();

  const saveCategory = useMutation({
    mutationFn: async ({ id, data }: { id?: string; data: any }) => {
      const url = id ? `/api/categories/${id}` : '/api/categories';
      const method = id ? 'PATCH' : 'POST';
      return fetcher(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: string) => {
      return fetcher(`/api/categories/${id}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });

  return { saveCategory, deleteCategory };
}
