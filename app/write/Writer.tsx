"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Logo } from "../components/Logo";
import { StoryDate } from "../components/Story";
import { newestFirst, type Entry } from "../lib/entry";
import { pageOf, REBUILD, storiesLeaving, useArrival } from "./arrival";
import { blankDraft, draftOf, storedDraft, type Draft } from "./draft";
import { Editor } from "./Editor";
import { Outcome, type Done } from "./Outcome";
import { hasSession, listEntries, onSignOut, signIn, signOut } from "./service";

function SignIn({ onDone }: { onDone: () => void }) {
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    setBusy(true);
    try {
      await signIn(password);
      onDone();
    } catch (error) {
      setProblem((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="desk key" onSubmit={submit}>
      <h1>
        <span lang="es">Hola</span>, Mónica
      </h1>
      <p className="lead">Enter your password to write.</p>
      {/* Gives password managers a name to save the password under */}
      <input type="text" name="username" autoComplete="username" defaultValue="monica" hidden readOnly />
      <label className="field">
        <span>Password</span>
        <input type="password" name="password" autoComplete="current-password" required autoFocus aria-describedby="problem" />
      </label>
      <p id="problem" className="problem" role="alert">
        {problem}
      </p>
      <button type="submit" className="btn" disabled={busy}>
        {busy ? "Opening…" : "Open the door"}
      </button>
    </form>
  );
}

function Row({ entry, onWrite }: { entry: Entry; onWrite: (draft: Draft) => void }) {
  const { slug, title, category, date, updated } = entry;
  const changes = storedDraft(slug);
  // Saved long ago means it's on the site. Otherwise its page may not exist yet, so look first.
  const [settled] = useState(() => Date.now() - Date.parse(updated) > REBUILD);
  const state = useArrival({ slug, version: updated }, settled);
  return (
    <li>
      <div>
        <h2>{title}</h2>
        <p>
          {category}, <StoryDate date={date} />
          {changes && <strong>Has changes you haven’t published</strong>}
        </p>
      </div>
      <p role="status" className="soon">
        {state === "waiting" && "On its way to the site…"}
        {state === "slow" && "Taking longer than usual"}
      </p>
      {state === "there" && (
        <a className="link" href={pageOf(slug)} aria-label={`View ${title}`}>
          View
        </a>
      )}
      <button type="button" className="link" onClick={() => onWrite(changes ?? draftOf(entry))} aria-label={`Edit ${title}`}>
        Edit
      </button>
    </li>
  );
}

/** Taken down here, but visitors see it until the site is rebuilt. */
function LeavingRow({ slug, title }: { slug: string; title: string }) {
  const state = useArrival({ slug });
  return (
    <li>
      <div>
        <h2>{title}</h2>
        <p>You took this story down</p>
      </div>
      <p role="status">
        {{ waiting: "Still on the site for a moment…", there: "Gone from the site", slow: "Taking longer than usual" }[state]}
      </p>
    </li>
  );
}

function Shelf({ onWrite }: { onWrite: (draft: Draft) => void }) {
  const [entries, setEntries] = useState<Entry[]>();
  const [problem, setProblem] = useState("");
  const [started] = useState(() => storedDraft());
  const [taken] = useState(storiesLeaving);
  const leaving = entries ? taken.filter((t) => !entries.some((e) => e.slug === t.slug)) : [];

  useEffect(() => {
    let gone = false;
    listEntries().then(
      (list) => gone || setEntries(list.sort(newestFirst)),
      (error: Error) => gone || setProblem(error.message),
    );
    return () => {
      gone = true;
    };
  }, []);

  return (
    <div className="desk">
      <h1>Your stories</h1>
      <div className="acts">
        <button type="button" className="btn" onClick={() => onWrite(started ?? blankDraft())}>
          {started ? (
            "Continue your draft"
          ) : (
            <>
              <Plus aria-hidden /> Write a new story
            </>
          )}
        </button>
        {started && <p>{started.entry.title || "No title yet"}</p>}
      </div>
      <p className="problem" role="alert">
        {problem}
      </p>
      {!entries && !problem && <p>Fetching your stories…</p>}
      {entries?.length === 0 && <p>Nothing is published yet. Your first story opens the first door.</p>}
      {entries && entries.length + leaving.length > 0 && (
        <ul className="shelf">
          {entries.map((entry) => (
            <Row key={entry.slug} entry={entry} onWrite={onWrite} />
          ))}
          {leaving.map(({ slug, title }) => (
            <LeavingRow key={slug} slug={slug} title={title} />
          ))}
        </ul>
      )}
    </div>
  );
}

/** Password, list of stories, editor, and what happened after publishing. */
export function Writer() {
  const [open, setOpen] = useState(hasSession);
  const [draft, setDraft] = useState<Draft>();
  const [done, setDone] = useState<Done>();
  useEffect(() => onSignOut(() => setOpen(false)), []);

  const show = (next: { draft?: Draft; done?: Done }) => {
    setDraft(next.draft);
    setDone(next.done);
    window.scrollTo(0, 0);
  };

  let view;
  if (!open) view = <SignIn onDone={() => setOpen(true)} />;
  else if (done) view = <Outcome done={done} onBack={() => show({})} />;
  else if (draft)
    // After signing in again, the stored draft is newer than the one the editor started with.
    view = <Editor start={storedDraft(draft.slug) ?? draft} onBack={() => show({})} onDone={(d) => show({ done: d })} />;
  else view = <Shelf onWrite={(d) => show({ draft: d })} />;

  return (
    <>
      <header className="bar">
        <div className="wrap">
          <Link href="/" className="home" aria-label="spanishteacher.mx, home">
            <Logo path="write" />
          </Link>
          <Link href="/oaxaca/" className="link blog">
            See the blog
          </Link>
          {open && (
            <button type="button" className="link" onClick={signOut}>
              Sign out
            </button>
          )}
        </div>
      </header>
      <main>{view}</main>
    </>
  );
}
