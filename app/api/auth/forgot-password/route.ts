import { NextResponse } from "next/server";
import axios from "axios";
import { encrypt } from "@/secure/__enc";
import { COOKIE_RESET_EMAIL_KEY } from "@/lib/authCookies";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const response = await axios.post(
      `${process.env.BASE_URL}/auth/forgot-password`,
      body,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const nextResponse = NextResponse.json(
      {
        success: true,
        message: response.data.message || "If the email exists, a reset link was sent",
      },
      { status: 200 }
    );

    if (body?.email) {
      nextResponse.cookies.set(COOKIE_RESET_EMAIL_KEY, encrypt(String(body.email)), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 6 * 60 * 60,
      });
    }

    return nextResponse;
  } catch (error: any) {
    console.error("Forgot password error:", error?.response?.data || error?.message);

    return NextResponse.json(
      {
        success: false,
        message: "Forgot password service temporarily unavailable",
      },
      { status: 503 }
    );
  }
}
