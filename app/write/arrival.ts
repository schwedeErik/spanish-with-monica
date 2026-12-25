import { useEffect, useState } from "react";
import { addressOf } from "../components/Go";
import { memory } from "./service";

/** A story on its way to the site. `version` is missing when it was taken down. */
type Trip = { slug: string; version?: string };
export const pageOf = (slug: string) => addressOf(`oaxaca/${slug}`);

/** After this long, a change is on the site for sure. */
export const REBUILD = 15 * 60_000;
const EVERY = 8_000;
const PATIENCE = 6 * 60_000;

/** After publishing, the site needs a moment to rebuild. This looks until the change is really there. */
export function useArrival({ slug, version }: Trip, arrived = false) {
  const [state, setState] = useState<"waiting" | "there" | "slow">(arrived ? "there" : "waiting");
  useEffect(() => {
    if (arrived) return;
    const start = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    let gone = false;
    const look = async () => {
      let there = false;
      try {
        const page = await fetch(`${pageOf(slug)}?at=${Date.now()}`, { cache: "no-store" });
        there = version ? page.ok && (await page.text()).includes(version) : page.status === 404;
      } catch {
        // Offline for a moment. The next look decides.
      }
      if (gone) return;
      if (there) return setState("there");
      if (Date.now() - start > PATIENCE) return setState("slow");
      timer = setTimeout(look, EVERY);
    };
    void look();
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [slug, version, arrived]);
  return state;
}

/* Stories that were taken down but may still be on the site for a moment */
type Leaving = { slug: string; title: string; at: number };
const LEAVING = "blog-leaving";

export function storiesLeaving(): Leaving[] {
  try {
    const list = JSON.parse(memory.get(LEAVING) ?? "[]") as Leaving[];
    return list.filter(({ at }) => Date.now() - at < REBUILD);
  } catch {
    return [];
  }
}
export function rememberLeaving(slug: string, title: string) {
  const others = storiesLeaving().filter((s) => s.slug !== slug);
  memory.set(LEAVING, JSON.stringify([{ slug, title, at: Date.now() }, ...others]));
}
