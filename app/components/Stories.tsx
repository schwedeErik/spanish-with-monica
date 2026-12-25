"use client";

import { useState } from "react";
import { CATEGORIES, type Category, type Entry } from "../lib/entry";
import { StoryCard, StoryRow } from "./StoryCard";

/** The whole guide: the newest story large, the others in rows, with a filter once there is something to filter. */
export function Stories({ entries }: { entries: Entry[] }) {
  const [only, setOnly] = useState<Category>();
  const used = CATEGORIES.filter((c) => entries.some((e) => e.category === c));
  const [newest, ...others] = entries;

  return (
    <>
      {used.length > 1 && (
        <div className="wrap pick" role="group" aria-label="Show stories about">
          {[undefined, ...used].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={only === c} onClick={() => setOnly(c)}>
              {c ?? "Everything"}
            </button>
          ))}
        </div>
      )}
      {only || !newest ? (
        <StoryRow entries={entries.filter((e) => e.category === only)} fill={!only} />
      ) : (
        <>
          <StoryCard entry={newest} first />
          <StoryRow entries={others} />
        </>
      )}
    </>
  );
}
