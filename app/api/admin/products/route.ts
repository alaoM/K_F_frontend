import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { getAuthToken, handleAxiosError } from "@/helpers/__helper";

export async function GET(request: NextRequest) {
  try {
    const token = await getAuthToken();
    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const params: Record<string, string> = {};
    for (const key of ["limit", "offset", "search", "category", "status", "sortBy"]) {
      const value = searchParams.get(key);
      if (value) params[key] = value;
    }

    const response = await axios.get(`${process.env.BASE_URL}/products/admin/all`, {
      params,
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json({ success: true, data: response.data });
  } catch (error) {
    return handleAxiosError(error);
  }
}
