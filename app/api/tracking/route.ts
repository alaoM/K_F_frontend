import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { getAuthToken } from "@/helpers/__helper";

export async function POST(request: NextRequest) {
  try {
    const token = await getAuthToken();
    const body = await request.json();

    await axios.post(`${process.env.BASE_URL}/tracking/event`, body, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      timeout: 3000,
    });

    return NextResponse.json({ success: true });
  } catch {
    // Tracking must never break user interaction
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
