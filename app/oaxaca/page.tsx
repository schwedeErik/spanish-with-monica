import type { Metadata } from "next";
import { Footer } from "../components/Footer";
import { Go } from "../components/Go";
import { Header } from "../components/Header";
import { Stories } from "../components/Stories";
import { GUIDE_PROMISES } from "../content";
import { allEntries } from "../lib/entries";

export const metadata: Metadata = {
  title: "Oaxaca, honestly",
  description: "Mónica’s honest guide to Oaxaca: what’s worth it, what to skip, and what to say in Spanish.",
  alternates: { canonical: "/oaxaca/" },
};

export default async function OaxacaPage() {
  const entries = await allEntries();
  return (
    <>
      <Header at="oaxaca" />
      <main>
        <section id="oaxaca" className="guide">
          <div className="wrap">
            <h1>Oaxaca, honestly</h1>
            <p className="lead">
              {entries.length
                ? "My local guide for visitors: what’s worth your time, what to skip, and what to say in Spanish when you get there."
                : "This will be my local guide for visitors. The paint is still wet, so come back soon for the first story."}
            </p>
          </div>
          <Stories entries={entries} />
        </section>
        <section className="promise">
          <div className="wrap">
            {!entries.length && (
              <>
                <h2>What every story will tell you</h2>
                <ul className="steps">
                  {GUIDE_PROMISES.map(({ title, body }) => (
                    <li key={title}>
                      <h3>{title}</h3>
                      <p>{body}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="acts">
              <Go to="book" className="btn">
                Learn the Spanish before you fly
              </Go>
              <Go to="" className="link">
                Back to the street
              </Go>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
