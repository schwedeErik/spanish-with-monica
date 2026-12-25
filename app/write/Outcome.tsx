"use client";

import { pageOf, useArrival } from "./arrival";

/** `version` is missing when the story was taken down */
export type Done = { slug: string; title: string; version?: string };

export function Outcome({ done, onBack }: { done: Done; onBack: () => void }) {
  const state = useArrival(done);
  const { slug, title, version } = done;
  const [heading, words] = {
    waiting: version
      ? ["On its way", "It’s saved. The website is being rebuilt, which usually takes two to three minutes. You can wait here or close this page."]
      : ["Taking it down", "Visitors can still see it until the website is rebuilt, which usually takes two to three minutes. You can wait here or close this page."],
    there: version ? ["It’s on the site", "Everyone can read it now."] : ["Taken down", "Nobody can open it any more."],
    slow: ["It’s saved", "But the website is taking longer than usual. Please look again in a while."],
  }[state];
  return (
    <div className="desk" role="status">
      <h1>{heading}</h1>
      <p className="lead">
        <strong>{title}</strong>
        <br />
        {words}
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
