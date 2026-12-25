// The blog service: checks the password and saves entries. It runs in two places with the same code:
// - on this computer inside `npm run dev`, saving into the project folder (files.ts)
// - online in the Cloudflare Worker that also serves the website, saving into the GitHub repository (github.ts, worker.ts)
import { cleanInput, ENTRY_DIR, PHOTO_DIR, PHOTO_ID, photosOf, SLUG, slugify, type Entry } from "../app/lib/entry.ts";

export type Change = { path: string; text?: string; photo?: string; remove?: true };
export interface Store {
  /** All published entries */
  entries(): Promise<Entry[]>;
  /** Keeps a picture until an entry uses it. The body is {"content": base64, "encoding": "base64"}. */
  addPhoto(body: ArrayBuffer): Promise<string>;
  photo(id: string): Promise<Response>;
  /** Saves all changes together or none of them */
  save(message: string, changes: Change[]): Promise<void>;
}
export type Settings = {
  store: Store;
  password: string | undefined;
  /** Signs sessions. Changing it, or the password, signs everyone out. */
  secret: string | undefined;
  mayTry(visitor: string): Promise<boolean>;
};

const HOURS = 12;
const MIN_PASSWORD = 12;
const MAX_PHOTO = 6_000_000;
const MAX_ENTRY = 200_000;

class Refusal extends Error {
  readonly status: number;
  readonly extra: object;
  constructor(status: number, message: string, extra: object = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

const bytes = (s: string) => new TextEncoder().encode(s);
async function sign(key: string, message: string) {
  const k = await crypto.subtle.importKey("raw", bytes(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, bytes(message)));
  return Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
}
/** Compares fingerprints instead of the words, so timing gives nothing away. */
async function same(a: string, b: string) {
  const key = crypto.randomUUID();
  const [x, y] = await Promise.all([sign(key, a), sign(key, b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i += 1) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

const todayInOaxaca = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());

async function readJson(request: Request) {
  const body = await request.text();
  if (body.length > MAX_ENTRY) throw new Refusal(413, "This story is too long.");
  try {
    const value: unknown = JSON.parse(body);
    if (typeof value === "object" && value !== null) return value as Record<string, unknown>;
  } catch {
    // Falls through to the refusal below.
  }
  throw new Refusal(400, "That request can’t be read.");
}

async function answer(request: Request, s: Settings): Promise<Response> {
  if (!s.password || s.password.length < MIN_PASSWORD)
    throw new Refusal(503, `The blog has no password yet. It needs at least ${MIN_PASSWORD} characters.`);
  if (!s.secret) throw new Refusal(503, "The blog can’t save yet: the GitHub key is missing.");
  const key = `${s.password}\n${s.secret}`;
  const parts = new URL(request.url).pathname.replace(/^\/api\/blog(?=\/|$)/, "").split("/").filter(Boolean);
  const route = `${request.method} ${parts[0] ?? ""}${parts.length > 1 ? "/:id" : ""}`;
  const id = parts[1] ?? "";
  if (parts.length > 2) throw new Refusal(404, "Not found.");

  if (route === "POST login") {
    if (!(await s.mayTry(request.headers.get("cf-connecting-ip") ?? "local")))
      throw new Refusal(429, "Too many tries. Wait a minute and try again.");
    const { password } = await readJson(request);
    if (typeof password !== "string" || !(await same(password, s.password)))
      throw new Refusal(401, "That’s not the right password.");
    const until = String(Date.now() + HOURS * 3_600_000);
    return Response.json({ session: `${until}.${await sign(key, until)}` });
  }

  // Everything below needs a valid session.
  const [until = "", mac = ""] = (request.headers.get("authorization") ?? "").replace(/^Bearer /, "").split(".");
  if (!(Number(until) > Date.now()) || !(await same(mac, await sign(key, until))))
    throw new Refusal(401, "Please enter the password again.");

  if (route === "GET entries") return Response.json({ entries: await s.store.entries() });

  if (route === "POST photos") {
    const body = Number(request.headers.get("content-length") ?? 0) > MAX_PHOTO ? undefined : await request.arrayBuffer();
    if (!body || body.byteLength > MAX_PHOTO) throw new Refusal(413, "This photo is too large.");
    return Response.json({ id: await s.store.addPhoto(body) });
  }
  if (route === "GET photos/:id" && PHOTO_ID.test(id)) return s.store.photo(id);

  if (route === "POST entries" || ((route === "PUT entries/:id" || route === "DELETE entries/:id") && SLUG.test(id))) {
    const all = await s.store.entries();
    const old = all.find((e) => e.slug === id);
    if (id && !old) throw new Refusal(404, "This story is no longer on the site.");
    const others = all.filter((e) => e !== old);
    const inUse = new Set(others.flatMap(photosOf).map((p) => p.id));
    const drop = (keep: Set<string>): Change[] =>
      [...new Set(old ? photosOf(old).map((p) => p.id) : [])]
        .filter((p) => !inUse.has(p) && !keep.has(p))
        .map((p) => ({ path: `${PHOTO_DIR}/${p}.jpg`, remove: true }));

    if (request.method === "DELETE" && old) {
      await s.store.save(`Blog: take down “${old.title}”`, [
        { path: `${ENTRY_DIR}/${old.slug}.json`, remove: true },
        ...drop(new Set()),
      ]);
      return Response.json({ ok: true });
    }

    const body = await readJson(request);
    // An old draft on another device must not silently overwrite a newer version.
    if (old && body.basedOn !== old.updated)
      throw new Refusal(409, "This story was changed on another device since you opened it.", { updated: old.updated });
    const { input, problems } = cleanInput(body.entry);
    if (problems.length) throw new Refusal(422, problems.join(" "));

    let slug = old?.slug ?? slugify(input.title);
    if (!old) for (let n = 2; others.some((e) => e.slug === slug); n += 1) slug = `${slugify(input.title)}-${n}`;
    const entry: Entry = { slug, date: old?.date ?? todayInOaxaca(), updated: new Date().toISOString(), ...input };
    const used = new Set(photosOf(entry).map((p) => p.id));
    const had = new Set(old ? photosOf(old).map((p) => p.id) : []);
    await s.store.save(`Blog: ${old ? "update" : "publish"} “${entry.title}”`, [
      { path: `${ENTRY_DIR}/${slug}.json`, text: `${JSON.stringify(entry, null, 2)}\n` },
      ...[...used].filter((p) => !had.has(p) && !inUse.has(p)).map((p) => ({ path: `${PHOTO_DIR}/${p}.jpg`, photo: p })),
      ...drop(used),
    ]);
    return Response.json({ entry });
  }
  throw new Refusal(404, "Not found.");
}

export async function handle(request: Request, settings: Settings): Promise<Response> {
  let response: Response;
  try {
    // Only the website itself may talk to the service, not pages elsewhere.
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) throw new Refusal(403, "Not allowed from this address.");
    response = await answer(request, settings);
  } catch (error) {
    if (error instanceof Refusal) response = Response.json({ error: error.message, ...error.extra }, { status: error.status });
    else {
      console.error(error);
      response = Response.json({ error: "Saving didn’t work just now. Nothing was changed. Please try again." }, { status: 502 });
    }
  }
  response = new Response(response.body, response);
  response.headers.set("cache-control", "no-store");
  response.headers.set("x-content-type-options", "nosniff");
  return response;
}
