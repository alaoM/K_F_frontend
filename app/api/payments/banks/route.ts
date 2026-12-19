import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { getAuthToken, handleAxiosError } from "@/helpers/__helper";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const gateway = searchParams.get("gateway") || "paystack";
    const token = await getAuthToken();

    const response = await axios.get(
      `${process.env.BASE_URL}/payment-gateways/banks`,
      {
        params: { gateway },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return NextResponse.json({ success: true, data: response.data });
  } catch (error) {
    return handleAxiosError(error);
  }
}