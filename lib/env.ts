export const SITE_URL = (
  process.env.NEXT_SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://faanks.com"
)
  .trim()
  .replace(/\/$/, "");

export const API_URL = (
  process.env.BASE_URL ||
  process.env.NEXT_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.faanks.com"
)
  .trim()
  .replace(/\/$/, "");

export const PAYSTACK_PUBLIC_KEY = (
  process.env.NEXT_PAYSTACK_PUB_KEY ||
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
  ""
).trim();

export const FLUTTERWAVE_PUBLIC_KEY = (
  process.env.NEXT_FLUTTERWAVE_PUB_KEY ||
  process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY ||
  ""
).trim();
