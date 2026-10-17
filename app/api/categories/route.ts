import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { revalidatePath } from "next/cache";
import { getAuthToken, handleAxiosError } from "@/helpers/__helper";
import {
    getCachedCategories,
    getStaleCategories,
    setCachedCategories,
    invalidateCategoriesCache,
} from "@/helpers/categoriesCache";

export async function GET() {
    try {
        const cached = getCachedCategories();
        if (cached) {
            return NextResponse.json(
                { success: true, data: cached },
                {
                    headers: {
                        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
                    },
                }
            );
        }

        try {
            const response = await axios.get(`${process.env.BASE_URL}/categories`, {
                timeout: 8000,
            });
            if (response.data) {
                setCachedCategories(response.data);
            }
            return NextResponse.json(
                { success: true, data: response.data },
                {
                    headers: {
                        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
                    },
                }
            );
        } catch (fetchErr: any) {
            // If backend throws 429 or any error, fallback to stale cache if available
            const stale = getStaleCategories();
            if (stale) {
                console.warn('Backend categories fetch failed (e.g. 429), serving stale cache.');
                return NextResponse.json(
                    { success: true, data: stale },
                    {
                        headers: {
                            'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
                        },
                    }
                );
            }
            return handleAxiosError(fetchErr);
        }
    } catch (e) {
        return handleAxiosError(e);
    }
}

export async function POST(req: NextRequest) {
    try {
        const token = await getAuthToken();
        const body = await req.json();
        const res = await axios.post(`${process.env.BASE_URL}/categories`, body, {
            headers: { Authorization: `Bearer ${token}` }
        });
        invalidateCategoriesCache();
        try {
            revalidatePath('/', 'layout');
        } catch {}
        return NextResponse.json({ success: true, data: res.data });
    } catch (e) { return handleAxiosError(e); }
}