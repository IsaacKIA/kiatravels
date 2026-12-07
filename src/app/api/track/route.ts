import { NextResponse } from "next/server";
import { siteConfig } from "@/data/site";
import { KIA_ISMS_BASE_URL } from "@/lib/kia-isms";

// Tighter sliding-window rate limiter for tracking lookups (8 attempts per 10 mins per IP)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const trackHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (trackHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    trackHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  trackHits.set(ip, recent);
  return false;
}

function sanitizeInput(value: unknown, maxLen = 60): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLen);
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host");
  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) return true;
    const allowedHost = new URL(siteConfig.siteUrl).host;
    return originUrl.host === allowedHost || originUrl.hostname === "localhost";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const noCache = { "Cache-Control": "no-store, max-age=0" };

  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: "Forbidden cross-origin request." },
        { status: 403, headers: noCache }
      );
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp = forwardedFor ? forwardedFor.split(",")[0].trim() : "local";
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many status lookup attempts. Please wait a few minutes or chat with our desk on WhatsApp.",
        },
        { status: 429, headers: noCache }
      );
    }

    const body = (await request.json()) as { client_ref?: unknown; phone?: unknown };
    const clientRef = sanitizeInput(body.client_ref, 40).toUpperCase();
    const phone = sanitizeInput(body.phone, 30);

    if (!clientRef || !phone) {
      return NextResponse.json(
        { ok: false, error: "Please enter both your Client Reference ID (e.g. KSC-000001) and Phone Number." },
        { status: 400, headers: noCache }
      );
    }

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.KIA_ISMS_API_KEY) {
      headers["X-KIA-API-KEY"] = process.env.KIA_ISMS_API_KEY;
    }

    const upstream = await fetch(`${KIA_ISMS_BASE_URL}/api/public/track`, {
      method: "POST",
      headers,
      body: JSON.stringify({ client_ref: clientRef, phone }),
      signal: AbortSignal.timeout(8000),
    });

    const data = (await upstream.json().catch(() => null)) as Record<string, unknown> | null;
    if (!upstream.ok || !data) {
      return NextResponse.json(
        {
          ok: false,
          error:
            (data && typeof data.error === "string" && data.error) ||
            "No matching client record found. Please verify your Client ID and Phone Number.",
        },
        { status: upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502, headers: noCache }
      );
    }

    return NextResponse.json(data, { status: 200, headers: noCache });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Status service temporarily unavailable. Please try again or contact our WhatsApp desk." },
      { status: 502, headers: noCache }
    );
  }
}
