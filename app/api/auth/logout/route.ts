import { NextResponse } from "next/server";
import axios from "axios";
import { cookies } from "next/headers";
import { decrypt } from "@/secure/__enc";
import { COOKIE_REFRESH_KEY, COOKIE_TOKEN_KEY, COOKIE_USER_KEY } from "@/lib/authCookies";

export async function POST() {
    const cookieStore = await cookies();
    const enc_token = cookieStore.get(COOKIE_TOKEN_KEY)?.value;
    const token = enc_token ? decrypt(enc_token) : null;

    if (token) {
        try {
            await axios.post(
                `${process.env.BASE_URL}/auth/logout`,
                {},
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
        } catch (error: any) {
            console.error("Backend logout error:", error?.response?.data || error?.message);
        }
    }

    const res = NextResponse.json(
        {
            success: true,
            message: "User logged out successfully",
        },
        { status: 200 }
    );

    res.cookies.delete(COOKIE_TOKEN_KEY);
    res.cookies.delete(COOKIE_REFRESH_KEY);
    res.cookies.delete(COOKIE_USER_KEY);
    return res;
}
