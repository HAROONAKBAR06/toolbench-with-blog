import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "tb_admin_session";
const SESSION_LENGTH_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error(
      "ADMIN_SESSION_SECRET is not set. Add it to your environment variables (any long random string)."
    );
  }
  return secret;
}

function sign(value) {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("hex");
}

/** Verifies the submitted password against ADMIN_PASSWORD using a constant-time comparison. */
export function verifyPassword(candidate) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    throw new Error(
      "ADMIN_PASSWORD is not set. Add it to your environment variables."
    );
  }
  const a = Buffer.from(String(candidate || ""));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) {
    // still run a comparison so failure timing doesn't leak length
    crypto.timingSafeEqual(Buffer.alloc(b.length), Buffer.alloc(b.length));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

/** Builds a signed "<expiry>.<hmac>" token string for the session cookie. */
export function createSessionToken() {
  const expiry = String(Date.now() + SESSION_LENGTH_MS);
  return `${expiry}.${sign(expiry)}`;
}

function isTokenValid(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return false;
  const [expiry, sig] = token.split(".");
  if (!expiry || !sig) return false;
  if (Date.now() > Number(expiry)) return false;
  const expectedSig = sign(expiry);
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** Reads and validates the admin session cookie on the server. Returns true/false. */
export function isAdminAuthed() {
  const token = cookies().get(COOKIE_NAME)?.value;
  return isTokenValid(token);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
export const ADMIN_COOKIE_MAX_AGE_SECONDS = SESSION_LENGTH_MS / 1000;
