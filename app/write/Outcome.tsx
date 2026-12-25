"use client";

import { pageOf, useArrival } from "./arrival";

/** `version` is missing when the story was taken down */
export type Done = { slug: string; title: string; version?: string };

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
          <a className="btn" href={pageOf(slug)}>
            Read it
          </a>
        )}
        <button type="button" className="link" onClick={onBack}>
          Back to your stories
        </button>
      </div>
    </div>
  );
}
