import "server-only";
import { APPLICATION_STATUSES, CATEGORIES } from "@/lib/application-config";

export const PAGE_SIZE = 50;

export type AdminFilters = { q: string; status: string; category: string; payment: string };

type SearchParams = Record<string, string | string[] | undefined>;

/** Reads and sanitises the dashboard filters from the URL (shared by the list and the CSV export). */
export function parseFilters(sp: SearchParams): AdminFilters {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const status = one("status");
  const category = one("category");
  const payment = one("payment");
  return {
    // Only letters, numbers and a few symbols: the value is used inside a PostgREST `or` filter.
    q: one("q").replace(/[^\p{L}\p{N}@.\-_ ]/gu, "").trim().slice(0, 100),
    status: APPLICATION_STATUSES.some((s) => s.id === status) ? status : "",
    category: CATEGORIES.some((c) => c.id === category) ? category : "",
    payment: payment === "verified" || payment === "unverified" ? payment : "",
  };
}

/** Applies the filters to a Supabase query on `applications`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function applyFilters<Q extends { or: any; eq: any }>(query: Q, f: AdminFilters): Q {
  let q = query;
  if (f.q) q = q.or(`full_name.ilike.%${f.q}%,email.ilike.%${f.q}%,application_id.ilike.%${f.q}%,phone.ilike.%${f.q}%`);
  if (f.status) q = q.eq("status", f.status);
  if (f.category) q = q.eq("category", f.category);
  if (f.payment) q = q.eq("payment_verified", f.payment === "verified");
  return q;
}

export function filtersToQuery(f: AdminFilters, extra: Record<string, string | number> = {}) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, ...extra })) if (v !== "" && v !== undefined) params.set(k, String(v));
  const s = params.toString();
  return s ? `?${s}` : "";
}
