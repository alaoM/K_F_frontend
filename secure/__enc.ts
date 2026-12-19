import crypto from "crypto";

function getKeyBuffer(): Buffer {
  const secretKey = (process.env.ENC_KEY || process.env.NEXT_PUBLIC_ENC_KEY || "").trim();
  if (!secretKey) {
    throw new Error("Missing ENC_KEY in server environment");
  }
  const keyBuffer = Buffer.from(secretKey, "hex");
  if (keyBuffer.length !== 32) {
    throw new Error("ENC_KEY must be a 64-character hex string (32 bytes)");
  }
  return keyBuffer;
}

// AES-256-CBC Encryption (Server-side only)
export function encrypt(text: string): string {
  const keyBuffer = getKeyBuffer();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", keyBuffer, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

// AES-256-CBC Decryption (Server-side only)
export function decrypt(data?: string): string | null {
  if (!data) return null;
  try {
    const keyBuffer = getKeyBuffer();
    const [ivHex, encrypted] = data.split(":");
    if (!ivHex || !encrypted) return null;
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", keyBuffer, iv);
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (err) {
    console.error("Decryption failed:", err);
    return null;
  }
}
