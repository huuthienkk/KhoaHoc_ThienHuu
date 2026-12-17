export type SessionPayload = {
  uid: string;
  email: string;
  sessionId: string;
  exp?: number;
};

const DEFAULT_TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();

  if (secret) {
    return secret;
  }

  if (process.env.NODE_ENV !== "production") {
    return "dev-insecure-session-secret";
  }

  throw new Error("Missing SESSION_SECRET environment variable.");
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export function isValidSessionPayload(value: unknown): value is SessionPayload {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.uid === "string" &&
    candidate.uid.trim().length > 0 &&
    typeof candidate.email === "string" &&
    candidate.email.trim().length > 0 &&
    typeof candidate.sessionId === "string" &&
    candidate.sessionId.trim().length > 0
  );
}

export async function signSessionToken(payload: SessionPayload, secret = getSessionSecret()): Promise<string> {
  if (!isValidSessionPayload(payload)) {
    throw new Error("Invalid session payload.");
  }

  const withExp: SessionPayload = {
    ...payload,
    exp: typeof payload.exp === "number" ? payload.exp : Date.now() + DEFAULT_TOKEN_TTL_MS
  };

  const body = toBase64Url(encoder.encode(JSON.stringify(withExp)));
  const key = await importHmacKey(secret);
  const signature = await globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(body));

  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret?: string
): Promise<SessionPayload | null> {
  if (!token) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }

  const [body, sigPart] = parts;
  const sigBytes = fromBase64Url(sigPart);
  if (!sigBytes) {
    return null;
  }

  try {
    const resolvedSecret = secret ?? getSessionSecret();
    const key = await importHmacKey(resolvedSecret);
    const valid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      encoder.encode(body)
    );
    if (!valid) {
      return null;
    }

    const bodyBytes = fromBase64Url(body);
    if (!bodyBytes) {
      return null;
    }

    const parsed: unknown = JSON.parse(decoder.decode(bodyBytes));
    if (!isValidSessionPayload(parsed)) {
      return null;
    }

    if (typeof parsed.exp !== "number" || Date.now() >= parsed.exp) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
