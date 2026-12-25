// What a blog entry is. Shared by the website, the writing page and the blog service,
// so all three agree on what may be saved.

export const CATEGORIES = ["Food and drink", "Places", "Crafts", "Day trips", "Festivals", "Good to know"] as const;
export type Category = (typeof CATEGORIES)[number];

export const VERDICTS = { go: "Yes, go", depends: "It depends", skip: "Skip it" } as const;
export type Answer = keyof typeof VERDICTS;

/** `id` is the fingerprint of the picture, which is also its file name: public/blog/<id>.jpg */
export type Photo = { id: string; w: number; h: number; alt: string };
export type Block =
  | { type: "text"; text: string }
  | { type: "heading"; text: string }
  | { type: "phrase"; es: string; en: string }
  | { type: "photo"; photo: Photo };

export type Entry = {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  /** First published, YYYY-MM-DD in Oaxaca */
  date: string;
  /** Last saved, ISO time */
  updated: string;
  verdict?: { answer: Answer; why: string };
  map?: string;
  cover?: Photo;
  blocks: Block[];
};
/** The part of an entry that Mónica fills in. The service adds slug and dates. */
export type EntryInput = Omit<Entry, "slug" | "date" | "updated">;

export const ENTRY_DIR = "content/oaxaca";
export const PHOTO_DIR = "public/blog";
export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const PHOTO_ID = /^[0-9a-f]{40}$/;

export const slugify = (title: string) =>
  title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "") || "story";

export const photosOf = (entry: Pick<Entry, "cover" | "blocks">) => [
  ...(entry.cover ? [entry.cover] : []),
  ...entry.blocks.flatMap((b) => (b.type === "photo" ? [b.photo] : [])),
];

type Loose = Record<string, unknown>;
const isObject = (v: unknown): v is Loose => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number) =>
  typeof v === "string"
    ? v
        .replace(/\r\n?/g, "\n")
        .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
        .trim()
        .slice(0, max)
    : "";

function cleanPhoto(v: unknown): Photo | undefined {
  if (!isObject(v) || typeof v.id !== "string" || !PHOTO_ID.test(v.id)) return undefined;
  const size = (n: unknown) => (typeof n === "number" && n >= 1 && n <= 10000 ? Math.round(n) : 0);
  const [w, h] = [size(v.w), size(v.h)];
  return w && h ? { id: v.id, w, h, alt: text(v.alt, 300) } : undefined;
}

function cleanBlock(v: unknown): Block | undefined {
  if (!isObject(v)) return undefined;
  if (v.type === "text" || v.type === "heading") {
    const t = text(v.text, v.type === "text" ? 8000 : 160);
    return t ? { type: v.type, text: t } : undefined;
  }
  if (v.type === "phrase") {
    const es = text(v.es, 300);
    return es ? { type: "phrase", es, en: text(v.en, 300) } : undefined;
  }
  if (v.type === "photo") {
    const photo = cleanPhoto(v.photo);
    return photo ? { type: "photo", photo } : undefined;
  }
  return undefined;
}

/** Keeps only what belongs in an entry, and says in plain words what is still missing. */
export function cleanInput(v: unknown): { input: EntryInput; problems: string[] } {
  const raw = isObject(v) ? v : {};
  const problems: string[] = [];
  const title = text(raw.title, 120);
  const summary = text(raw.summary, 280);
  const blocks = (Array.isArray(raw.blocks) ? raw.blocks.slice(0, 120) : []).flatMap((b) => cleanBlock(b) ?? []);
  if (!title) problems.push("The story needs a title.");
  if (!summary) problems.push("Add one sentence that says what the story is about.");
  if (!blocks.some((b) => b.type === "text")) problems.push("Write at least one paragraph.");

  const input: EntryInput = {
    title,
    summary,
    category: CATEGORIES.find((c) => c === raw.category) ?? CATEGORIES[0],
    blocks,
  };
  const verdict = isObject(raw.verdict) ? raw.verdict : {};
  if (typeof verdict.answer === "string" && Object.hasOwn(VERDICTS, verdict.answer))
    input.verdict = { answer: verdict.answer as Answer, why: text(verdict.why, 280) };
  const map = text(raw.map, 1000);
  if (map) {
    const url = URL.canParse(map) ? new URL(map) : undefined;
    if (url?.protocol === "https:") input.map = url.href;
    else problems.push("The map link has to start with https://");
  }
  const cover = cleanPhoto(raw.cover);
  if (cover) input.cover = cover;
  return { input, problems };
}

/** Reads a stored entry. Returns nothing when the file is damaged, so one bad file can't stop the site. */
export function readEntry(json: string): Entry | undefined {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return undefined;
  }
  if (!isObject(raw)) return undefined;
  const { input, problems } = cleanInput(raw);
  const { slug, date, updated } = raw;
  if (problems.length || typeof slug !== "string" || !SLUG.test(slug)) return undefined;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || typeof updated !== "string") return undefined;
  return { slug, date, updated, ...input };
}

export const newestFirst = (a: Entry, b: Entry) => b.date.localeCompare(a.date) || b.updated.localeCompare(a.updated);
