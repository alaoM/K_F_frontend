'use client';

import { useQuery } from '@tanstack/react-query';

export interface ShippingConfig {
  deliveryFee: number;
  internationalDeliveryFee: number;
  freeDeliveryEnabled: boolean;
  freeDeliveryThreshold: number;
  deliveryEstimateText: string;
}

const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  deliveryFee: 0,
  internationalDeliveryFee: 0,
  freeDeliveryEnabled: false,
  freeDeliveryThreshold: 0,
  deliveryEstimateText: '',
};

export function useShippingConfig() {
  const query = useQuery<ShippingConfig>({
    queryKey: ['system-settings', 'shipping'],
    queryFn: async () => {
      const res = await fetch('/api/system-settings/shipping');
      if (!res.ok) return DEFAULT_SHIPPING_CONFIG;
      const data = await res.json();
      return {
        deliveryFee: Math.max(0, Number(data?.deliveryFee ?? 0) || 0),
        internationalDeliveryFee: Math.max(0, Number(data?.internationalDeliveryFee ?? 0) || 0),
        freeDeliveryEnabled: Boolean(data?.freeDeliveryEnabled),
        freeDeliveryThreshold: Math.max(0, Number(data?.freeDeliveryThreshold ?? 0) || 0),
        deliveryEstimateText: String(data?.deliveryEstimateText ?? '').trim(),
      };
    },
    staleTime: 60 * 1000,
  });

  return {
    ...query,
    config: query.data ?? DEFAULT_SHIPPING_CONFIG,
  };
}

export function computeDeliveryFee(
  subtotal: number,
  config: ShippingConfig,
  shippingCountry?: string | null
): number {
  const normalizedCountry = (shippingCountry || '').trim().toLowerCase();
  const isInternational = Boolean(normalizedCountry && normalizedCountry !== 'nigeria');

  if (isInternational) {
    return Math.max(
      0,
      config.internationalDeliveryFee > 0 ? config.internationalDeliveryFee : config.deliveryFee
    );
  }

  if (
    config.freeDeliveryEnabled &&
    config.freeDeliveryThreshold > 0 &&
    subtotal >= config.freeDeliveryThreshold
  ) {
    return 0;
  }
  return Math.max(0, config.deliveryFee);
}
