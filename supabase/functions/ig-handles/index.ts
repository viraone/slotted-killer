// Names and Instagram handles of comics, for the owner's desktop app (NoCap Edit) to suggest tags. Nothing
// else about anyone leaves here. Opened only by a secret of its own (IG_HANDLES_KEY), never the public key,
// and with no CORS headers on purpose: no web page should read this.
import { readSheetRows, requiredEnv } from "../_shared/sheet.ts";

export type Person = { name: string; handle: string };
const NOT_NAMES = new Set(["na", "none", "no", "nothing", "n.a", "n.a."]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

/** "@name", "name" or a profile link -> "name"; "" for anything that is not one username. */
export function handleOf(raw: string): string {
  const text = raw.trim();
  const link = text.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([^/?#\s]+)/i);
  const name = (link ? link[1] : text.replace(/^@+/, "")).toLowerCase();
  return /^[a-z0-9._]{1,30}$/.test(name) && /[a-z0-9]/.test(name) && !NOT_NAMES.has(name) ? name : "";
}

/** One entry per handle, the first one seen winning. */
export function peopleOf(rows: { name?: unknown; instagram?: unknown }[]): Person[] {
  const seen = new Map<string, Person>();
  for (const row of rows) {
    const handle = handleOf(String(row.instagram ?? ""));
    if (handle && !seen.has(handle)) seen.set(handle, { name: String(row.name ?? "").trim().slice(0, 80), handle });
  }
  return [...seen.values()];
}

/** Compared as digests, so the time taken says nothing about the secret. */
async function same(a: string, b: string): Promise<boolean> {
  const digest = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0;
}

async function signups(): Promise<{ name?: unknown; instagram?: unknown }[]> {
  const key = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  const query = "select=name,instagram&is_verified=eq.true&instagram=not.is.null&order=created_at.desc&limit=1000";
  const response = await fetch(`${requiredEnv("SUPABASE_URL")}/rest/v1/signups?${query}`, { headers: { apikey: key, authorization: `Bearer ${key}` } });
  if (!response.ok) throw new Error(`sign-ups read failed (${response.status})`);
  return await response.json();
}

type Account = { email_confirmed_at?: string; created_at?: string; last_sign_in_at?: string; user_metadata?: { stage_name?: unknown; instagram?: unknown } };

/** Comics' accounts keep their stage name and handle after the weekly clean-up of sign-ups. Latest seen first. */
async function accounts(): Promise<{ name?: unknown; instagram?: unknown }[]> {
  const key = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  const all: Account[] = [];
  for (let page = 1; page <= 10; page++) {
    const response = await fetch(`${requiredEnv("SUPABASE_URL")}/auth/v1/admin/users?page=${page}&per_page=200`, { headers: { apikey: key, authorization: `Bearer ${key}` } });
    if (!response.ok) throw new Error(`accounts read failed (${response.status})`);
    const users: Account[] = (await response.json()).users ?? [];
    all.push(...users);
    if (users.length < 200) break;
  }
  const seen = (u: Account) => Date.parse(u.last_sign_in_at ?? u.created_at ?? "") || 0;
  return all.filter((u) => u.email_confirmed_at).sort((a, b) => seen(b) - seen(a))
    .map((u) => ({ name: u.user_metadata?.stage_name, instagram: u.user_metadata?.instagram }));
}

export async function handler(request: Request): Promise<Response> {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const secret = Deno.env.get("IG_HANDLES_KEY") ?? "";
  if (secret.length < 32) return json({ error: "Not set up" }, 503);
  if (!(await same(request.headers.get("x-handles-key") ?? "", secret))) return json({ error: "Unauthorized" }, 401);
  // This week's sign-ups first, then comics' accounts, then the sheet (newest rows last in it). One source
  // failing still answers.
  const sources = await Promise.allSettled([signups(), accounts(), readSheetRows().then((rows) => [...rows].reverse())]);
  for (const source of sources) if (source.status === "rejected") console.error("ig-handles:", source.reason?.message ?? source.reason);
  if (sources.every((source) => source.status === "rejected")) return json({ error: "The handles could not be loaded." }, 502);
  const rows = sources.flatMap((source) => (source.status === "fulfilled" ? source.value : []));
  return json({ people: peopleOf(rows), partial: sources.some((source) => source.status === "rejected") });
}

if (import.meta.main) Deno.serve(handler);
