import Link from "next/link";
import { VERDICTS, type Entry } from "../lib/entry";
import { House, WetDoor } from "./House";
import { SitePhoto, StoryDate } from "./Story";

export function StoryCard({ entry, first = false }: { entry: Entry; first?: boolean }) {
  const { slug, title, summary, category, date, cover, verdict } = entry;
  return (
    <article className={first ? "card first" : "card"}>
      <Link href={`/oaxaca/${slug}/`}>
        {cover ? (
          <div className="shot">
            <SitePhoto photo={cover} />
          </div>
        ) : (
          <House category={category} />
        )}
        <div className="talk">
          <p className="name">
            {category}, <StoryDate date={date} />
          </p>
          <h3>{title}</h3>
          <p>{summary}</p>
          {verdict && <p className={`says ${verdict.answer}`}>{VERDICTS[verdict.answer]}</p>}
        </div>
      </Link>
    </article>
  );
}

/** Stories side by side. While there are fewer than three, freshly painted doors fill the row. */
export function StoryRow({ entries, fill = true }: { entries: Entry[]; fill?: boolean }) {
  const wet = fill ? Math.max(0, 3 - entries.length) : 0;
  return (
    <div className="row">
      {entries.map((entry) => (
        <StoryCard key={entry.slug} entry={entry} />
      ))}
      {Array.from({ length: wet }, (_, i) => (
        <WetDoor key={i} index={entries.length + i} />
      ))}
    </div>
  );
}
