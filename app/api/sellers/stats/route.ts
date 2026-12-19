import { getAuthToken, handleAxiosError } from "@/helpers/__helper";
import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const token = await getAuthToken();
        const { searchParams } = new URL(request.url);
        const days = searchParams.get("days");

        const res = await axios.get(`${process.env.BASE_URL}/system-settings/seller/stats`, {
            params: days ? { days } : {},
            headers: { Authorization: `Bearer ${token}` }
        });

        return NextResponse.json({ success: true, data: res.data });
    } catch (e) {
        return handleAxiosError(e);
    }
}
