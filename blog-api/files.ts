// Saves entries into the project folder. Used by `npm run dev` only.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { ENTRY_DIR, PHOTO_DIR, readEntry } from "../app/lib/entry.ts";
import type { Store } from "./api.ts";

export function fileStore(root: string): Store {
  const at = (p: string) => path.join(/* turbopackIgnore: true */ root, p);
  const waiting = (id: string) => at(`.blog-photos/${id}.jpg`);
  const readPhoto = (id: string) => readFile(waiting(id)).catch(() => readFile(at(`${PHOTO_DIR}/${id}.jpg`)));
  return {
    async entries() {
      const names = await readdir(at(ENTRY_DIR)).catch(() => []);
      const files = names.filter((n) => n.endsWith(".json")).map((n) => readFile(at(`${ENTRY_DIR}/${n}`), "utf8"));
      return (await Promise.all(files)).flatMap((json) => readEntry(json) ?? []);
    },
    async addPhoto(body) {
      const { content } = JSON.parse(new TextDecoder().decode(body)) as { content: string };
      const data = Buffer.from(content, "base64");
      // The same fingerprint that git and GitHub use for a file
      const id = createHash("sha1").update(`blob ${data.length}\0`).update(data).digest("hex");
      await mkdir(at(".blog-photos"), { recursive: true });
      await writeFile(waiting(id), data);
      return id;
    },
    async photo(id) {
      const data = await readPhoto(id).catch(() => undefined);
      if (!data) return Response.json({ error: "This photo is gone." }, { status: 404 });
      return new Response(new Uint8Array(data), { headers: { "content-type": "image/jpeg" } });
    },
    async save(_message, changes) {
      // Read every photo first, so nothing is written when one is missing.
      const ready = await Promise.all(
        changes.map(async (c) => ({ ...c, data: c.photo ? await readPhoto(c.photo) : c.text })),
      );
      await mkdir(at(".blog-photos"), { recursive: true });
      for (const { path: p, data } of ready) {
        if (data === undefined) {
          // Pictures of a story that was taken down are kept, in case it comes back.
          if (p.startsWith(PHOTO_DIR)) await rename(at(p), waiting(path.basename(p, ".jpg"))).catch(() => {});
          await rm(at(p), { force: true });
        }
        else {
          await mkdir(path.dirname(at(p)), { recursive: true });
          await writeFile(at(p), data);
        }
      }
    },
  };
}
