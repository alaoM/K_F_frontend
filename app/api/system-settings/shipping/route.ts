import { NextResponse } from 'next/server';
import axios from 'axios';
import { API_URL } from '@/lib/env';

export async function GET() {
  try {
    const res = await axios.get(`${API_URL}/system-settings/shipping`, {
      timeout: 8000,
    });
    return NextResponse.json(res.data, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (error: any) {
    console.error('Failed to fetch shipping config:', error?.response?.data || error?.message);
    return NextResponse.json(
      {
        deliveryFee: 0,
        internationalDeliveryFee: 0,
        freeDeliveryEnabled: false,
        freeDeliveryThreshold: 0,
        deliveryEstimateText: '',
      },
      { status: 200 }
    );
  }
}
