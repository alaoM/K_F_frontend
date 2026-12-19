export const COOKIE_USER_KEY = "_user_";
export const COOKIE_TOKEN_KEY = "_tkn_";
export const COOKIE_REFRESH_KEY = "_ref_";
export const COOKIE_RESET_EMAIL_KEY = "u_mail";

export const getCookieOptions = (days = 1) => ({
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: days * 24 * 60 * 60,
});

export const getServerAuthCookieOptions = (days = 1) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: days * 24 * 60 * 60,
});
