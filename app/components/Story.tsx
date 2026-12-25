import type { ComponentType } from "react";
import { VERDICTS, type Block, type EntryInput, type Photo } from "../lib/entry";
import { House } from "./House";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const photoPath = (photo: Photo) => `/blog/${photo.id}.jpg`;
type PhotoView = ComponentType<{ photo: Photo; eager?: boolean }>;

export function SitePhoto({ photo, eager = false }: { photo: Photo; eager?: boolean }) {
  return (
    // Stories are saved as plain files, so there is nothing for next/image to optimise.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={BASE + photoPath(photo)}
      alt={photo.alt}
      width={photo.w}
      height={photo.h}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const StoryDate = ({ date }: { date: string }) => <time dateTime={date}>{day.format(new Date(date))}</time>;

/** Turns pasted web addresses into links. Everything else stays plain text. */
function Linked({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)])/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} rel="noopener">
        {part.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
      </a>
    ) : (
      part
    ),
  );
}

function Piece({ block, PhotoView }: { block: Block; PhotoView: PhotoView }) {
  switch (block.type) {
    case "heading":
      return <h2>{block.text}</h2>;
    case "text":
      return block.text.split(/\n\s*\n/).map((paragraph, i) => (
        <p key={i}>
          <Linked text={paragraph} />
        </p>
      ));
    case "phrase":
      return (
        <div className="phrase">
          <p lang="es">{block.es}</p>
          {block.en && <p>{block.en}</p>}
        </div>
      );
    case "photo":
      return (
        <figure className={block.photo.h > block.photo.w ? "tall" : undefined}>
          <PhotoView photo={block.photo} />
        </figure>
      );
  }
}

type Props = { entry: EntryInput; date?: string; PhotoView?: PhotoView };

/** One story. The site and the preview on the writing page show exactly the same thing. */
export function Story({ entry, date, PhotoView = SitePhoto }: Props) {
  const { title, summary, category, cover, verdict, map, blocks } = entry;
  return (
    <article className="tale">
      <header className="wrap">
        <div>
          <p className="name">
            {category}
            {date && (
              <>
                , <StoryDate date={date} />
              </>
            )}
          </p>
          <h1>{title}</h1>
          <p className="lead">{summary}</p>
        </div>
        {cover ? (
          <div className={cover.h > cover.w ? "shot tall" : "shot"}>
            <PhotoView photo={cover} eager />
          </div>
        ) : (
          <House category={category} />
        )}
      </header>
      <div className="body">
        {verdict && (
          <aside className="worth">
            <h2>Is it worth it?</h2>
            <p className={`says ${verdict.answer}`}>{VERDICTS[verdict.answer]}</p>
            {verdict.why && <p>{verdict.why}</p>}
          </aside>
        )}
        {blocks.map((block, i) => (
          <Piece key={i} block={block} PhotoView={PhotoView} />
        ))}
        {map && (
          <a className="link" href={map} target="_blank" rel="noopener">
            Show it on the map
          </a>
        )}
      </div>
    </article>
  );
}
