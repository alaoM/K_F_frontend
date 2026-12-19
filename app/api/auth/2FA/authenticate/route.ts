import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { handleAxiosError } from "@/helpers/__helper";
import { encrypt } from "@/secure/__enc";
import { COOKIE_REFRESH_KEY, COOKIE_TOKEN_KEY, getServerAuthCookieOptions } from "@/lib/authCookies";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { rememberMe, ...backendPayload } = body;

        const response = await axios.post(`${process.env.BASE_URL}/auth/2fa/authenticate`, backendPayload);
        const { user, accessToken, refreshToken } = response.data;

        const frontendResponse = {
            success: true,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
                isEmailVerified: user.isEmailVerified ?? user.isVerified,
                isOnboarded: user.isOnboarded,
            },
        };

        const nextResponse = NextResponse.json(frontendResponse, { status: 200 });
        if (accessToken) {
            const cookieDays = rememberMe ? 30 : 1;
            nextResponse.cookies.set(COOKIE_TOKEN_KEY, encrypt(accessToken), getServerAuthCookieOptions(cookieDays));
            if (refreshToken) {
                nextResponse.cookies.set(
                    COOKIE_REFRESH_KEY,
                    encrypt(refreshToken),
                    getServerAuthCookieOptions(rememberMe ? 30 : 7)
                );
            }
        }

        return nextResponse;
    } catch (e) {
        console.error("2FA Authentication Error:", e);
        return handleAxiosError(e);
    }
}
