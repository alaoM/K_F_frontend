import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { getAuthToken, handleAxiosError } from "@/helpers/__helper";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reference =
      searchParams.get("reference") ||
      searchParams.get("tx_ref") ||
      searchParams.get("transaction_id");
    const gateway =
      searchParams.get("gateway") ||
      (searchParams.get("tx_ref") ? "flutterwave" : "paystack");
    const tx_ref = searchParams.get("tx_ref");
    const transaction_id = searchParams.get("transaction_id");

    const token = await getAuthToken();

    const response = await axios.get(
      `${process.env.BASE_URL}/payment-gateways/verify`,
      {
        params: {
          reference,
          gateway,
          ...(tx_ref ? { tx_ref } : {}),
          ...(transaction_id ? { transaction_id } : {}),
        },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return NextResponse.json(response.data);
  } catch (error) {
    return handleAxiosError(error);
  }
}