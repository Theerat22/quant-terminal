import crypto from "crypto";

/**
 * Webull OpenAPI request signing (HMAC-SHA1).
 * Implements the exact 3-step algorithm from
 * https://developer.webull.com/apis/docs/authentication/signature
 *
 * Signed material = path + query params + (MD5 of body) + signing headers,
 * sorted alphabetically, URL-encoded, then HMAC-SHA1 with `${appSecret}&`.
 *
 * This file is server-only. App secret / access token must never reach the browser.
 */

const SIGNING_HEADER_KEYS = [
  "x-app-key",
  "x-signature-algorithm",
  "x-signature-version",
  "x-signature-nonce",
  "x-timestamp",
  "host",
] as const;

export interface SignArgs {
  path: string;
  host: string;
  appKey: string;
  appSecret: string;
  query?: Record<string, string | number | boolean | undefined>;
  /** Compact JSON string EXACTLY as sent on the wire (no extra spaces). */
  bodyString?: string;
}

export interface SignedHeaders extends Record<string, string> {
  "x-app-key": string;
  "x-timestamp": string;
  "x-signature": string;
  "x-signature-algorithm": string;
  "x-signature-version": string;
  "x-signature-nonce": string;
  "x-version": string;
}

function md5UpperHex(input: string): string {
  return crypto.createHash("md5").update(input, "utf8").digest("hex").toUpperCase();
}

export function buildSignedHeaders({
  path,
  host,
  appKey,
  appSecret,
  query = {},
  bodyString,
}: SignArgs): SignedHeaders {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const nonce = crypto.randomUUID().replace(/-/g, "");

  const signingHeaders: Record<string, string> = {
    "x-app-key": appKey,
    "x-timestamp": timestamp,
    "x-signature-algorithm": "HMAC-SHA1",
    "x-signature-version": "1.0",
    "x-signature-nonce": nonce,
    host,
  };

  // Merge query params + signing headers, drop undefined query values.
  const merged: Record<string, string> = { ...signingHeaders };
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") merged[k] = String(v);
  }

  // str1: sorted key=value joined by &
  const str1 = Object.keys(merged)
    .sort()
    .map((k) => `${k}=${merged[k]}`)
    .join("&");

  // str3: path & str1 [& MD5(body)]
  let str3 = `${path}&${str1}`;
  if (bodyString && bodyString.length > 0) {
    str3 += `&${md5UpperHex(bodyString)}`;
  }

  const encoded = encodeURIComponent(str3);
  const signature = crypto
    .createHmac("sha1", `${appSecret}&`)
    .update(encoded, "utf8")
    .digest("base64");

  return {
    "x-app-key": appKey,
    "x-timestamp": timestamp,
    "x-signature": signature,
    "x-signature-algorithm": "HMAC-SHA1",
    "x-signature-version": "1.0",
    "x-signature-nonce": nonce,
    "x-version": "v2",
  };
}

export const _signingHeaderKeys = SIGNING_HEADER_KEYS;
