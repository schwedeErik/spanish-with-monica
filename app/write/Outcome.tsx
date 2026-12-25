"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addressOf } from "../components/Go";

/** `version` is missing when the story was taken down */
export type Done = { slug: string; title: string; version?: string };

const EVERY = 8_000;
const PATIENCE = 6 * 60_000;

/** After publishing, the site needs a moment to rebuild. This looks until the change is really there. */
function useArrival({ slug, version }: Done) {
  const [state, setState] = useState<"waiting" | "there" | "slow">("waiting");
  useEffect(() => {
    const start = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    let gone = false;
    const look = async () => {
      let there = false;
      try {
        const page = await fetch(`${addressOf(`oaxaca/${slug}`)}?at=${Date.now()}`, { cache: "no-store" });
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
  }, [slug, version]);
  return state;
}

export function Outcome({ done, onBack }: { done: Done; onBack: () => void }) {
  const state = useArrival(done);
  const { slug, title, version } = done;
  const words = {
    waiting: version
      ? "It’s saved. The website is being rebuilt, which usually takes about two minutes. You can wait here or close this page."
      : "It’s removed. The website is being rebuilt, which usually takes about two minutes.",
    there: version ? "Everyone can read it now." : "Nobody can open it any more.",
    slow: "It’s saved, but the website is taking longer than usual. Please look again in a while.",
  };
  return (
    <div className="desk" role="status">
      <h1>{version ? (state === "there" ? "It’s on the site" : "Published") : "Taken down"}</h1>
      <p className="lead">
        <strong>{title}</strong>
        <br />
        {words[state]}
      </p>
      <div className="acts">
        {version && state === "there" && (
          <Link className="btn" href={`/oaxaca/${slug}/`}>
            Read it
          </Link>
        )}
        <button type="button" className="link" onClick={onBack}>
          Back to your stories
        </button>
      </div>
    </div>
  );
}
