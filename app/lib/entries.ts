import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { ENTRY_DIR, newestFirst, readEntry, type Entry } from "./entry";

/** All published stories, newest first. Runs while the site is being built, never in the browser. */
export async function allEntries(): Promise<Entry[]> {
  const dir = path.join(process.cwd(), ENTRY_DIR);
  const names = (await readdir(dir).catch(() => [] as string[])).filter((n) => n.endsWith(".json"));
  const entries = await Promise.all(
    names.map(async (name) => {
      const entry = readEntry(await readFile(path.join(dir, name), "utf8"));
      if (!entry) console.warn(`Skipped ${ENTRY_DIR}/${name}: it isn’t a complete story.`);
      return entry ?? [];
    }),
  );
  return entries.flat().sort(newestFirst);
}
