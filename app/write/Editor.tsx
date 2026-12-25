"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { ArrowDown, ArrowUp, Heading, MessageCircle, Pilcrow, Trash2 } from "lucide-react";
import { House } from "../components/House";
import { Story } from "../components/Story";
import { CATEGORIES, cleanInput, VERDICTS, type Answer, type Block, type Photo } from "../lib/entry";
import { rememberLeaving } from "./arrival";
import { forgetDraft, newKey, part, storeDraft, type Draft, type Part } from "./draft";
import type { Done } from "./Outcome";
import { DeskPhoto, PhotoPicker } from "./Photos";
import { removeEntry, saveEntry, ServiceError } from "./service";

/** A text field that grows with its text. */
function Grow({ value, ...rest }: ComponentProps<"textarea">) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [value]);
  return <textarea ref={ref} rows={1} value={value} {...rest} />;
}

function PhotoField({ photo, onChange, onRemove }: { photo: Photo; onChange: (photo: Photo) => void; onRemove?: () => void }) {
  return (
    <>
      <div className="photo">
        <DeskPhoto photo={photo} />
      </div>
      <label className="field">
        <span>What does the photo show? This is read aloud to people who can’t see it.</span>
        <input value={photo.alt} maxLength={300} onChange={(e) => onChange({ ...photo, alt: e.target.value })} />
      </label>
      <div className="acts">
        <PhotoPicker label="Use another photo" onPhoto={(p) => onChange({ ...p, alt: photo.alt })} />
        {onRemove && (
          <button type="button" className="link" onClick={onRemove}>
            No photo
          </button>
        )}
      </div>
    </>
  );
}

const NAMES = { text: "Text", heading: "Heading", phrase: "Spanish phrase", photo: "Photo" };
const isEmpty = (b: Block) => (b.type === "photo" ? false : b.type === "phrase" ? !b.es && !b.en : !b.text);

function PartField({ value, onChange }: { value: Part; onChange: (part: Part) => void }) {
  switch (value.type) {
    case "text":
      return (
        <Grow
          className="para"
          aria-label="Text"
          placeholder="Write here. Leave an empty line to start a new paragraph."
          maxLength={8000}
          value={value.text}
          onChange={(e) => onChange({ ...value, text: e.target.value })}
        />
      );
    case "heading":
      return (
        <Grow
          className="heading"
          aria-label="Heading"
          placeholder="Heading"
          maxLength={160}
          value={value.text}
          onChange={(e) => onChange({ ...value, text: e.target.value.replace(/\n/g, " ") })}
        />
      );
    case "phrase":
      return (
        <>
          <Grow
            className="spanish"
            lang="es"
            aria-label="In Spanish"
            placeholder="¿Qué se dice?"
            maxLength={300}
            value={value.es}
            onChange={(e) => onChange({ ...value, es: e.target.value })}
          />
          <Grow
            className="para"
            aria-label="In English"
            placeholder="What it means in English"
            maxLength={300}
            value={value.en}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
          />
        </>
      );
    case "photo":
      return <PhotoField photo={value.photo} onChange={(photo) => onChange({ ...value, photo })} />;
  }
}

type Props = { start: Draft; onBack: () => void; onDone: (done: Done) => void };

export function Editor({ start, onBack, onDone }: Props) {
  const [draft, setDraft] = useState(start);
  const [kept, setKept] = useState<boolean>();
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [newer, setNewer] = useState<string>();
  const [removed, setRemoved] = useState<{ part: Part; index: number }>();
  const [asking, setAsking] = useState<"discard" | "remove">();
  const { slug, entry } = draft;
  const { blocks, cover, verdict } = entry;

  const keep = (next: Draft) => {
    setDraft(next);
    setKept(storeDraft(next));
    setProblems([]);
  };
  const change = (more: Partial<Draft["entry"]>) => keep({ ...draft, entry: { ...entry, ...more } });
  // Photos arrive a little later, so they are added to the draft as it is by then.
  const latest = useRef(draft);
  useEffect(() => {
    latest.current = draft;
  }, [draft]);
  const add = (block: Block) => {
    const now = latest.current;
    keep({ ...now, entry: { ...now.entry, blocks: [...now.entry.blocks, part(block)] } });
  };
  const setCover = (photo?: Photo) => keep({ ...latest.current, entry: { ...latest.current.entry, cover: photo } });
  const setPart = (next: Part) => {
    const now = latest.current;
    keep({ ...now, entry: { ...now.entry, blocks: now.entry.blocks.map((b) => (b.key === next.key ? next : b)) } });
  };
  const move = (index: number, by: number) => {
    const list = [...blocks];
    list.splice(index + by, 0, ...list.splice(index, 1));
    change({ blocks: list });
  };
  const drop = (index: number) => {
    setRemoved(isEmpty(blocks[index]) ? undefined : { part: blocks[index], index });
    change({ blocks: blocks.filter((_, i) => i !== index) });
  };
  const undo = () => {
    if (!removed) return;
    change({ blocks: blocks.toSpliced(removed.index, 0, { ...removed.part, key: newKey() }) });
    setRemoved(undefined);
  };

  const attempt = async (work: () => Promise<void>) => {
    setBusy(true);
    setProblems([]);
    try {
      await work();
    } catch (error) {
      if (error instanceof ServiceError && error.status === 409) setNewer(error.updated);
      else setProblems([(error as Error).message]);
      setBusy(false);
    }
  };
  const publish = (basedOn = draft.basedOn) => {
    const { input, problems: missing } = cleanInput(entry);
    if (missing.length) return setProblems(missing);
    return attempt(async () => {
      const saved = await saveEntry(input, slug, basedOn);
      forgetDraft(slug);
      onDone({ slug: saved.slug, title: saved.title, version: saved.updated });
    });
  };
  const takeDown = () =>
    attempt(async () => {
      if (!slug) return;
      await removeEntry(slug);
      forgetDraft(slug);
      rememberLeaving(slug, entry.title);
      onDone({ slug, title: entry.title });
    });
  const discard = () => {
    forgetDraft(slug);
    onBack();
  };

  const { input } = cleanInput(entry);
  return (
    <>
      {preview ? (
        <Story entry={{ ...input, title: input.title || "No title yet" }} PhotoView={DeskPhoto} />
      ) : (
        <div className="desk">
          <button type="button" className="link" onClick={onBack}>
            Back to your stories
          </button>
          <label className="field">
            <span>Title</span>
            <Grow
              className="title"
              maxLength={120}
              value={entry.title}
              onChange={(e) => change({ title: e.target.value.replace(/\n/g, " ") })}
            />
          </label>
          <label className="field">
            <span>What is it about, in one sentence?</span>
            <Grow
              className="para"
              maxLength={280}
              value={entry.summary}
              onChange={(e) => change({ summary: e.target.value.replace(/\n/g, " ") })}
            />
          </label>

          <fieldset>
            <legend>Which door does it belong to?</legend>
            <div className="choice">
              {CATEGORIES.map((c) => (
                <label key={c}>
                  <input type="radio" name="category" checked={entry.category === c} onChange={() => change({ category: c })} />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Main photo</legend>
            {cover ? (
              <PhotoField photo={cover} onChange={setCover} onRemove={() => setCover()} />
            ) : (
              <div className="nophoto">
                <House category={entry.category} />
                <div>
                  <p>Without a photo, the story gets this painted door.</p>
                  <PhotoPicker label="Add a photo" onPhoto={setCover} />
                </div>
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend>The story</legend>
            <ol className="parts">
              {blocks.map((b, i) => (
                <li key={b.key}>
                  <div className="tools" role="group" aria-label={`${NAMES[b.type]}, part ${i + 1} of ${blocks.length}`}>
                    <span aria-hidden="true">{NAMES[b.type]}</span>
                    <button type="button" aria-label="Move up" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                      <ArrowUp aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      title="Move down"
                      disabled={i === blocks.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      <ArrowDown aria-hidden />
                    </button>
                    <button type="button" aria-label="Remove" title="Remove" onClick={() => drop(i)}>
                      <Trash2 aria-hidden />
                    </button>
                  </div>
                  <PartField value={b} onChange={setPart} />
                </li>
              ))}
            </ol>
            {removed && (
              <p role="status">
                {NAMES[removed.part.type]} removed.{" "}
                <button type="button" className="link" onClick={undo}>
                  Put it back
                </button>
              </p>
            )}
            <div className="acts add">
              <button type="button" className="link" onClick={() => add({ type: "text", text: "" })}>
                <Pilcrow aria-hidden /> Add text
              </button>
              <button type="button" className="link" onClick={() => add({ type: "heading", text: "" })}>
                <Heading aria-hidden /> Add a heading
              </button>
              <button type="button" className="link" onClick={() => add({ type: "phrase", es: "", en: "" })}>
                <MessageCircle aria-hidden /> Add a Spanish phrase
              </button>
              <PhotoPicker label="Add a photo" onPhoto={(photo) => add({ type: "photo", photo })} />
            </div>
          </fieldset>

          <fieldset>
            <legend>Is it worth it? (optional)</legend>
            <div className="choice">
              <label>
                <input type="radio" name="verdict" checked={!verdict} onChange={() => change({ verdict: undefined })} />
                Don’t say
              </label>
              {(Object.keys(VERDICTS) as Answer[]).map((answer) => (
                <label key={answer}>
                  <input
                    type="radio"
                    name="verdict"
                    checked={verdict?.answer === answer}
                    onChange={() => change({ verdict: { answer, why: verdict?.why ?? "" } })}
                  />
                  {VERDICTS[answer]}
                </label>
              ))}
            </div>
            {verdict && (
              <label className="field">
                <span>Why, and for whom?</span>
                <Grow
                  className="para"
                  maxLength={280}
                  value={verdict.why}
                  onChange={(e) => change({ verdict: { ...verdict, why: e.target.value } })}
                />
              </label>
            )}
          </fieldset>
          <label className="field">
            <span>Map link (optional). In Google Maps, tap Share and copy the link.</span>
            <input
              type="url"
              inputMode="url"
              placeholder="https://"
              value={entry.map ?? ""}
              onChange={(e) => change({ map: e.target.value || undefined })}
            />
          </label>

          <div className="last">
            {asking ? (
              <>
                <p>
                  {asking === "remove"
                    ? "Take this story off the website? Its address will stop working."
                    : slug
                      ? "Throw away your changes? The published story stays as it is."
                      : "Throw away this draft? It can’t be brought back."}
                </p>
                <div className="acts">
                  <button type="button" className="btn" disabled={busy} onClick={asking === "remove" ? takeDown : discard}>
                    {asking === "remove" ? "Yes, take it down" : "Yes, throw it away"}
                  </button>
                  <button type="button" className="link" onClick={() => setAsking(undefined)}>
                    Keep it
                  </button>
                </div>
              </>
            ) : (
              <div className="acts">
                <button type="button" className="link" onClick={() => setAsking("discard")}>
                  {slug ? "Throw away my changes" : "Throw away this draft"}
                </button>
                {slug && (
                  <button type="button" className="link" onClick={() => setAsking("remove")}>
                    Take the story down
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="publish">
        <div className="wrap">
          <div role="alert">
            {newer ? (
              <p>
                This story was changed on another device since you started.{" "}
                <button type="button" className="link" onClick={() => (setNewer(undefined), publish(newer))}>
                  Publish mine anyway
                </button>{" "}
                <button type="button" className="link" onClick={discard}>
                  Throw mine away
                </button>
              </p>
            ) : (
              problems.map((p) => (
                <p key={p} className="problem">
                  {p}
                </p>
              ))
            )}
          </div>
          <p className="kept">
            {kept === false ? "This browser can’t keep drafts. Publish before you close the page." : kept && "Draft kept on this device"}
          </p>
          <button
            type="button"
            className="link"
            onClick={() => {
              setPreview(!preview);
              window.scrollTo(0, 0);
            }}
          >
            {preview ? "Keep writing" : "Preview"}
          </button>
          <button type="button" className="btn" disabled={busy} onClick={() => publish()}>
            {busy ? "Saving…" : slug ? "Publish changes" : "Publish"}
          </button>
        </div>
      </div>
    </>
  );
}
