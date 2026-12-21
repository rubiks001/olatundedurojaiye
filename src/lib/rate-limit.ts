/**
 * Two limits per visitor: 5 requests per 10 minutes in memory (per server instance), and Cloudflare's own
 * 5 per minute, which holds across instances.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

const hits = new Map<string, number[]>();

type Limiter = { limit(o: { key: string }): Promise<{ success: boolean }> };

export async function rateLimited(key: string): Promise<boolean> {
  if (busy(key)) return true;
  try {
    const { FORM_LIMIT } = getCloudflareContext().env as unknown as { FORM_LIMIT?: Limiter };
    return FORM_LIMIT ? !(await FORM_LIMIT.limit({ key })).success : false;
  } catch {
    return false; // `npm run dev` has no Cloudflare behind it
  }
}

function busy(key: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return false;
}

export function clientKey(req: Request): string {
  // Cloudflare sets this one itself, so a visitor can't fake it.
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
