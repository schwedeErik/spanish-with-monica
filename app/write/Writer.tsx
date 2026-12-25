"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Logo } from "../components/Logo";
import { StoryDate } from "../components/Story";
import { newestFirst, type Entry } from "../lib/entry";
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

function Shelf({ onWrite }: { onWrite: (draft: Draft) => void }) {
  const [entries, setEntries] = useState<Entry[]>();
  const [problem, setProblem] = useState("");
  const [started] = useState(() => storedDraft());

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
      {entries && entries.length > 0 && (
        <ul className="shelf">
          {entries.map((entry) => {
            const changes = storedDraft(entry.slug);
            return (
              <li key={entry.slug}>
                <div>
                  <h2>{entry.title}</h2>
                  <p>
                    {entry.category}, <StoryDate date={entry.date} />
                    {changes && <strong> Has changes you haven’t published</strong>}
                  </p>
                </div>
                <Link className="link" href={`/oaxaca/${entry.slug}/`} aria-label={`View ${entry.title}`}>
                  View
                </Link>
                <button
                  type="button"
                  className="link"
                  onClick={() => onWrite(changes ?? draftOf(entry))}
                  aria-label={`Edit ${entry.title}`}
                >
                  Edit
                </button>
              </li>
            );
          })}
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
