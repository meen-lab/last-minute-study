import crypto from "crypto";
import type { NextRequest } from "next/server";
import type { RateLimitStatus } from "./types";

export const MAX_HINTS_PER_SESSION = 20;
export const SESSION_COOKIE_NAME = "spm_hint_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

interface SessionPayload {
  sid: string;
  count: number;
  resetAt: number;
}

const memorySessions = new Map<string, { count: number; resetAt: number }>();

function getSigningSecret(): string {
  return (
    process.env.RATE_LIMIT_SECRET ||
    process.env.ILMU_API_KEY ||
    "spm-study-platform-hackathon-session-secret"
  );
}

function signPayload(encoded: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
}

function encodeSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

function decodeSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) {
    return null;
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }
  const [encoded, sig] = parts;
  const expectedSig = signPayload(encoded);

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;
    if (
      typeof parsed.sid === "string" &&
      typeof parsed.count === "number" &&
      typeof parsed.resetAt === "number"
    ) {
      return {
        sid: parsed.sid,
        count: Math.max(0, Math.floor(parsed.count)),
        resetAt: parsed.resetAt,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function pruneMemorySessions(now: number): void {
  if (memorySessions.size < 1000) {
    return;
  }
  for (const [key, entry] of memorySessions.entries()) {
    if (entry.resetAt <= now) {
      memorySessions.delete(key);
    }
  }
}

export function getSessionState(request: NextRequest): SessionPayload {
  const now = Date.now();
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const decoded = decodeSessionToken(rawToken);

  if (!decoded || decoded.resetAt <= now) {
    return {
      sid: crypto.randomUUID(),
      count: 0,
      resetAt: now + SESSION_TTL_MS,
    };
  }

  const mem = memorySessions.get(decoded.sid);
  const effectiveCount =
    mem && mem.resetAt > now ? Math.max(decoded.count, mem.count) : decoded.count;

  return {
    sid: decoded.sid,
    count: effectiveCount,
    resetAt: decoded.resetAt,
  };
}

export function toRateLimitStatus(payload: SessionPayload): RateLimitStatus {
  return {
    limit: MAX_HINTS_PER_SESSION,
    used: payload.count,
    remaining: Math.max(0, MAX_HINTS_PER_SESSION - payload.count),
    resetAt: payload.resetAt,
  };
}

export function consumeHintQuota(request: NextRequest): {
  allowed: boolean;
  rateLimit: RateLimitStatus;
  cookieValue: string;
  isHttps: boolean;
} {
  const now = Date.now();
  pruneMemorySessions(now);

  const current = getSessionState(request);
  const proto =
    request.headers.get("x-forwarded-proto") ||
    request.nextUrl.protocol.replace(":", "");
  const isHttps = proto === "https";

  if (current.count >= MAX_HINTS_PER_SESSION) {
    return {
      allowed: false,
      rateLimit: toRateLimitStatus(current),
      cookieValue: encodeSessionToken(current),
      isHttps,
    };
  }

  const nextPayload: SessionPayload = {
    sid: current.sid,
    count: current.count + 1,
    resetAt: current.resetAt,
  };

  memorySessions.set(nextPayload.sid, {
    count: nextPayload.count,
    resetAt: nextPayload.resetAt,
  });

  return {
    allowed: true,
    rateLimit: toRateLimitStatus(nextPayload),
    cookieValue: encodeSessionToken(nextPayload),
    isHttps,
  };
}
