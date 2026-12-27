import dayDoor from "../art/day-door.webp";
import dayKeys from "../art/day-keys.webp";
import dayLevels from "../art/day-levels.webp";
import duskDoor from "../art/dusk-door.webp";
import duskKeys from "../art/dusk-keys.webp";
import duskLevels from "../art/dusk-levels.webp";
import { CONTACT, FAQ, KEYS, LEVELS, STEPS, type SectionId } from "../content";
import { Booking } from "./Booking";
import { Footer } from "./Footer";
import { Go } from "./Go";
import { Header } from "./Header";
import { Painting, Slice } from "./Painting";
import { Portrait } from "./Portrait";
import { Quiz } from "./Quiz";
import { StartAt } from "./StartAt";
import { Street } from "./Street";

/** The whole street. `startAt` is set when someone arrives at an address like /levels. */
export function Home({ startAt }: { startAt?: SectionId }) {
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
            </div>
          </div>
        </section>

        <section id="lessons" tabIndex={-1}>
          <div className="wrap">
            <h2>Inside a lesson</h2>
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
            <h2>Find your level</h2>
            <p className="lead">Every floor you climb gives you a wider view.</p>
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
          <div className="wrap">
            <details className="try">
              <summary>Not sure? Try five quick questions</summary>
              <Quiz />
            </details>
          </div>
        </section>

        <section id="prices" tabIndex={-1}>
          <div className="wrap">
            <h2>Pick up your keys</h2>
            <p className="lead">One key opens one lesson. Take a full ring and each lesson costs less.</p>
          </div>
          <ul className="keys">
            {KEYS.map(({ name, price, detail, note }, i) => (
              <li key={name}>
                <Slice day={dayKeys} dusk={duskKeys} index={i} of={KEYS.length} />
                <div>
                  <h3>{name}</h3>
                  <p className="amt">
                    {price} <small>MXN</small>
                  </p>
                  <p>{detail}</p>
                  <p className="deal">{note}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="book" tabIndex={-1}>
          <div className="wrap enter">
            <div className="welcome">
              <div>
                <h2 lang="es">¡Pásale!</h2>
                <p className="lead">
                  That’s “come on in”. Pick a time and start speaking. Nothing is charged online: I’ll confirm on
                  WhatsApp, and you pay by transfer or in person.
                </p>
                <p className="contact">
                  <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                  <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
                </p>
              </div>
              <div className="door-ajar">
                <Painting day={dayDoor} dusk={duskDoor} />
              </div>
            </div>
            <Booking />
          </div>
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
      </main>
      <Footer />
      <Go to="book" className="btn pocket">
        Book a lesson
      </Go>
      {startAt && <StartAt id={startAt} />}
    </>
  );
}
