import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { handleAxiosError } from "@/helpers/__helper";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await axios.post(`${process.env.BASE_URL}/newsletter/contact`, body, {
      headers: { "Content-Type": "application/json" },
    });
    return NextResponse.json({ success: true, data: response.data });
  } catch (error) {
    return handleAxiosError(error);
  }
}
