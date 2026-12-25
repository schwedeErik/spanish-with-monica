import dayDoor from "../art/day-door.webp";
import dayKeys from "../art/day-keys.webp";
import dayLevels from "../art/day-levels.webp";
import duskDoor from "../art/dusk-door.webp";
import duskKeys from "../art/dusk-keys.webp";
import duskLevels from "../art/dusk-levels.webp";
import { CONTACT, FAQ, KEYS, LEVELS, STEPS, type SectionId } from "../content";
import { allEntries } from "../lib/entries";
import { Booking } from "./Booking";
import { Footer } from "./Footer";
import { Go } from "./Go";
import { Header } from "./Header";
import { Painting, Slice } from "./Painting";
import { Portrait } from "./Portrait";
import { Quiz } from "./Quiz";
import { StartAt } from "./StartAt";
import { StoryRow } from "./StoryCard";
import { Street } from "./Street";

/** The whole street. `startAt` is set when someone arrives at an address like /levels. */
export async function Home({ startAt }: { startAt?: SectionId }) {
  const stories = (await allEntries()).slice(0, 3);
  return (
    <>
      <Header />
      <main>
        <div className="hero" id="top" tabIndex={-1}>
          <div className="wrap top">
            <h1>Spanish opens doors</h1>
            <div className="intro">
              <p>
                Live one-to-one lessons with Mónica, a psychologist and Spanish teacher from Mexico. Pick a door and
                step in.
              </p>
              <div className="acts">
                <Go to="book" className="btn">
                  Book a lesson
                </Go>
                <Go to="levels" className="link">
                  Find your level
                </Go>
              </div>
            </div>
          </div>
          <Street />
        </div>

        <section id="monica" tabIndex={-1}>
          <div className="wrap meet">
            <Portrait />
            <div className="words">
              <h2>
                <span lang="es">¡Hola!</span> I’m Mónica
              </h2>
              <p className="lead">
                I create personalized Spanish lessons that feel natural, practical and connected to real life, whether
                you’re beginning your journey or want to speak with more confidence and ease.
              </p>
              <p>
                With a background in educational psychology and learning processes, I design lessons around the way you
                learn best, so what you practice actually sticks.
              </p>
              <blockquote>
                <p>“Language is more than grammar. It’s a way of connecting, exploring, and experiencing the world.”</p>
                <footer>Mónica Ramírez, psychologist and Spanish teacher</footer>
              </blockquote>
            </div>
          </div>
        </section>

        <section id="lessons" tabIndex={-1}>
          <div className="wrap">
            <h2>From the sidewalk to the table</h2>
            <ol className="steps">
              {STEPS.map(({ title, body }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
            <p className="fmt">One-to-one, 60 minutes, live on Google Meet.</p>
          </div>
        </section>

        <section id="levels" tabIndex={-1}>
          <div className="wrap">
            <h2>Start at any door</h2>
            <p className="lead">
              Every floor you climb gives you a wider view. The levels follow the CEFR, the scale that schools, employers
              and official exams use worldwide.
            </p>
          </div>
          <ol className="climb">
            {LEVELS.map(({ code, name, body }, i) => (
              <li key={code}>
                <Slice day={dayLevels} dusk={duskLevels} index={i} of={LEVELS.length} />
                <div>
                  <h3>{code}</h3>
                  <strong>{name}</strong>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="wrap try">
            <div>
              <h2>Which door is yours?</h2>
              <p className="lead">Five quick questions from A1 to B1. No account needed.</p>
            </div>
            <Quiz />
          </div>
        </section>

        <section id="oaxaca" tabIndex={-1}>
          <div className="wrap">
            <h2>Knock, and Oaxaca opens</h2>
            <p className="lead">
              {stories.length
                ? "My local guide for visitors: what’s worth your time, what to skip, and what to say when you get there."
                : "My honest guide to Oaxaca is on its way. The paint is still wet, so come back soon."}
            </p>
          </div>
          <StoryRow entries={stories} />
          <div className="wrap">
            <Go to="oaxaca" className="link">
              {stories.length ? "All Oaxaca stories" : "What the guide will be"}
            </Go>
          </div>
        </section>

        <section id="prices" tabIndex={-1}>
          <div className="wrap">
            <h2>Pick up your keys</h2>
            <p className="lead">One key opens one lesson. Take a full ring and each lesson costs less.</p>
          </div>
          <ul className="keys">
            {KEYS.map(({ name, price, detail, note, cta }, i) => (
              <li key={name}>
                <Slice day={dayKeys} dusk={duskKeys} index={i} of={KEYS.length} />
                <h3>{name}</h3>
                <p className="amt">
                  {price} <small>MXN</small>
                </p>
                <p>{detail}</p>
                <p className="deal">{note}</p>
                <Go to="book" className="btn">
                  {cta}
                </Go>
              </li>
            ))}
          </ul>
          <div className="wrap faq">
            <h2>Before you knock</h2>
            <div>
              {FAQ.map(({ question, answer }) => (
                <details key={question} name="faq">
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="book" tabIndex={-1}>
          <div className="welcome">
            <div className="say">
              <h2 lang="es">¡Pásale!</h2>
              <p className="lead">
                That’s “come on in”. Pick a time and start speaking. Nothing is charged online: I’ll confirm on WhatsApp,
                and you pay by transfer or in person.
              </p>
              <p className="contact">
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              </p>
            </div>
            <div className="pic">
              <Painting day={dayDoor} dusk={duskDoor} />
            </div>
          </div>
          <div className="wrap">
            <Booking />
          </div>
        </section>
      </main>
      <Footer />
      <Go to="book" className="btn pocket">
        Book a lesson
      </Go>
      {startAt && <StartAt id={startAt} />}
    </>
  );
}
