// Everything the writing page says to the blog service (blog-api/).
import type { Entry, EntryInput, Photo } from "../lib/entry";

const API = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/blog`;

export class ServiceError extends Error {
  readonly status: number;
  /** On a conflict: when the newer version was saved */
  readonly updated?: string;
  constructor(status: number, message: string, updated?: string) {
    super(message);
    this.status = status;
    this.updated = updated;
  }
}

/* Local storage can be switched off or full. Writing must go on without it. */
export const memory = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Nothing was stored.
    }
  },
};

const SESSION = "blog-session";
export const hasSession = () => Number((memory.get(SESSION) ?? "").split(".")[0]) > Date.now();
let session = "";
const signedOut = new Set<() => void>();
export function onSignOut(listener: () => void) {
  signedOut.add(listener);
  return () => void signedOut.delete(listener);
}
export function signOut() {
  session = "";
  memory.remove(SESSION);
  signedOut.forEach((listener) => listener());
}

async function ask(method: string, path: string, body?: object): Promise<Response> {
  const key = session || memory.get(SESSION);
  let response: Response;
  try {
    response = await fetch(`${API}/${path}/`, {
      method,
      headers: { ...(key && { authorization: `Bearer ${key}` }), ...(body && { "content-type": "application/json" }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ServiceError(0, "No connection right now. Your draft is safe on this device.");
  }
  if (response.ok) return response;
  const { error, updated } = (await response.json().catch(() => ({}))) as { error?: string; updated?: string };
  if (response.status === 401 && path !== "login") signOut();
  throw new ServiceError(response.status, error ?? "The blog service isn’t answering. Your draft is safe on this device.", updated);
}
const json = async <T>(...args: Parameters<typeof ask>) => (await ask(...args)).json() as Promise<T>;

export async function signIn(password: string) {
  session = (await json<{ session: string }>("POST", "login", { password })).session;
  memory.set(SESSION, session);
}
export const listEntries = async () => (await json<{ entries: Entry[] }>("GET", "entries")).entries;
export const saveEntry = async (entry: EntryInput, slug?: string, basedOn?: string) =>
  (await json<{ entry: Entry }>(slug ? "PUT" : "POST", slug ? `entries/${slug}` : "entries", { entry, basedOn })).entry;
export const removeEntry = (slug: string) => ask("DELETE", `entries/${slug}`);

/* Photos: made smaller here, which also removes the hidden data phones add, such as the place. */
const LONGEST = 1600;
const pictures = new Map<string, Promise<string>>();

export async function addPhoto(file: File): Promise<Photo> {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new ServiceError(0, "This photo can’t be opened here. Please use a JPG or PNG file.");
  });
  const scale = Math.min(1, LONGEST / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const draw = canvas.getContext("2d");
  if (!draw) throw new ServiceError(0, "This browser can’t prepare photos.");
  draw.fillStyle = "#fff";
  draw.fillRect(0, 0, canvas.width, canvas.height);
  draw.imageSmoothingQuality = "high";
  draw.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const url = canvas.toDataURL("image/jpeg", 0.8);
  const { id } = await json<{ id: string }>("POST", "photos", { content: url.slice(url.indexOf(",") + 1), encoding: "base64" });
  pictures.set(id, Promise.resolve(url));
  return { id, w: canvas.width, h: canvas.height, alt: "" };
}

/** A photo as the service has it, so it also shows before the story is on the site. */
export function loadPhoto(id: string) {
  let picture = pictures.get(id);
  if (!picture) {
    picture = ask("GET", `photos/${id}`).then(async (r) => URL.createObjectURL(await r.blob()));
    picture.catch(() => pictures.delete(id));
    pictures.set(id, picture);
  }
  return picture;
}
