"use client";

import { useEffect, useState } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Mail,
  Menu,
  Phone,
  RotateCcw,
  X,
} from "lucide-react";

const NAV_LINKS = [
  { href: "#booking", label: "Book" },
  { href: "#about", label: "About" },
  { href: "#how", label: "Lessons" },
  { href: "#levels", label: "Levels" },
  { href: "#practice", label: "Practice" },
  { href: "#packages", label: "Packages" },
  { href: "#faq", label: "FAQ" },
] as const;

type PracticeOption = { text: string; correct: boolean };

const PRACTICE_QUESTIONS: {
  level: string;
  prompt: string;
  options: PracticeOption[];
  tip: string;
}[] = [
  {
    level: "A1",
    prompt: "How do you say “My name is Ana” in Spanish?",
    options: [
      { text: "Yo es Ana", correct: false },
      { text: "Mi nombre soy Ana", correct: false },
      { text: "Me llamo Ana", correct: true },
      { text: "Yo llamo Ana", correct: false },
    ],
    tip: "Me llamo… is the standard A1 way to introduce yourself.",
  },
  {
    level: "A2",
    prompt: "Which sentence correctly uses ser vs estar?",
    options: [
      { text: "Estoy cansado hoy", correct: true },
      { text: "Soy cansado hoy", correct: false },
      { text: "Estoy profesor hoy", correct: false },
      { text: "Soy en casa ahora", correct: false },
    ],
    tip: "Temporary states like tiredness use estar. Ser is for lasting identity.",
  },
  {
    level: "A2",
    prompt: "You want to say you went to the store yesterday. Which is correct?",
    options: [
      { text: "Ayer fui a la tienda", correct: true },
      { text: "Ayer voy a la tienda", correct: false },
      { text: "Ayer iba a la tienda ahora", correct: false },
      { text: "Ayer iré a la tienda", correct: false },
    ],
    tip: "Fui is the preterite of ir, right for a finished past action.",
  },
  {
    level: "B1",
    prompt: "Which option best expresses a polite request?",
    options: [
      { text: "¿Podrías ayudarme, por favor?", correct: true },
      { text: "Ayúdame ahora mismo", correct: false },
      { text: "Tú ayudas a mí", correct: false },
      { text: "Quiero que ayudas", correct: false },
    ],
    tip: "Conditional forms like podrías sound more polite and natural at B1.",
  },
  {
    level: "B1",
    prompt: "Which sentence correctly talks about something you used to do?",
    options: [
      { text: "Cuando era niño, jugaba al fútbol", correct: true },
      { text: "Cuando era niño, jugué al fútbol siempre", correct: false },
      { text: "Cuando era niño, juego al fútbol", correct: false },
      { text: "Cuando era niño, he jugado al fútbol cada día", correct: false },
    ],
    tip: "The imperfect (jugaba) describes habits and ongoing past situations.",
  },
];

function shuffleOptions(options: PracticeOption[]): PracticeOption[] {
  const copy = [...options];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const CEFR_LEVELS = [
  {
    code: "A1",
    name: "Beginner",
    body: "Greetings, introductions, everyday words, and simple present-tense sentences.",
  },
  {
    code: "A2",
    name: "Elementary",
    body: "Describe routines, past events, plans, and handle short social conversations.",
  },
  {
    code: "B1",
    name: "Intermediate",
    body: "Express opinions, tell stories, and manage most travel and work situations.",
  },
  {
    code: "B2",
    name: "Upper Intermediate",
    body: "Speak with more fluency, argue a point, and follow complex conversations.",
  },
  {
    code: "C1",
    name: "Advanced",
    body: "Discuss nuanced topics, use precise vocabulary, and sound natural in demanding situations.",
  },
] as const;

const LESSON_STEPS = [
  {
    step: "01",
    title: "We place your level",
    body: "Your first lesson starts with a light conversation so we know where you are and where you want to go.",
  },
  {
    step: "02",
    title: "We speak from minute one",
    body: "Lessons feel natural and practical: real dialogue, grammar when you need it, always tied to everyday life.",
  },
  {
    step: "03",
    title: "You leave with a clear next step",
    body: "I design each class around how you learn best, so you always know what to practice before we meet again.",
  },
] as const;

const PACKAGES = [
  {
    name: "Single Lesson",
    duration: "60 min",
    price: "$500",
    priceNote: "MXN per lesson",
    description:
      "One private 1-on-1 Spanish lesson aligned to your CEFR level: speaking, listening, grammar, and vocabulary that move you forward.",
    features: [
      "Level-based lesson plan",
      "Active speaking practice",
      "Instant feedback & correction",
    ],
    highlighted: false,
    cta: "Book your lesson",
    ctaNote: "",
  },
  {
    name: "5-Lesson Pack",
    duration: "5 × 60 min",
    price: "$400",
    priceNote: "MXN per lesson · $2,000 total",
    description:
      "Five private lessons at a lower per-lesson rate, ideal for steady progress through your current CEFR level.",
    features: [
      "Save $100 per lesson vs single",
      "Progress tracking by level",
      "Materials matched to your CEFR goals",
    ],
    highlighted: false,
    cta: "Book pack & choose 5 slots",
    ctaNote: "",
  },
  {
    name: "10-Lesson Pack",
    duration: "10 × 60 min",
    price: "$350",
    priceNote: "MXN per lesson · $3,500 total",
    description:
      "Ten private lessons at the best per-lesson rate, best for committed learners building real momentum.",
    features: [
      "Save $150 per lesson vs single",
      "Progress tracking by level",
      "Materials matched to your CEFR goals",
    ],
    highlighted: true,
    cta: "Book pack & choose 10 slots",
    ctaNote: "",
  },
] as const;

const FAQ_ITEMS = [
  {
    question: "What Spanish levels do you teach?",
    answer:
      "A1 through C1. In our first lesson we’ll chat so I can place you at the right level and build from there.",
  },
  {
    question: "How do I join online classes?",
    answer:
      "When you book, you’ll get a Google Calendar invite with a Google Meet link. Just click the Meet link at class time. No extra software needed.",
  },
  {
    question: "How does payment work?",
    answer:
      "Nothing is charged online. After you book, I’ll confirm on WhatsApp. You can pay by transfer or in person.",
  },
  {
    question: "What is the cancellation policy?",
    answer:
      "Life happens. Please reschedule or cancel at least 12 hours ahead so I can free the slot. Late cancellations may forfeit the session.",
  },
] as const;

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="text-xs font-semibold tracking-[0.22em] text-accent uppercase">
      {children}
    </p>
  );
}

const CAL_LINK = "monica-ramirez-l3dppw/spanish-lessons";
const CAL_EMBED_JS = "https://app.cal.com/embed/embed.js";
const CAL_NAMESPACE = "spanish-lessons";

function CalBooking() {
  useEffect(() => {
    void (async () => {
      const cal = await getCalApi({
        namespace: CAL_NAMESPACE,
        embedJsUrl: CAL_EMBED_JS,
      });
      cal("ui", {
        hideEventTypeDetails: true,
        layout: "month_view",
        theme: "light",
        colorScheme: "light",
      });
    })();
  }, []);

  return (
    <Cal
      namespace={CAL_NAMESPACE}
      embedJsUrl={CAL_EMBED_JS}
      calLink={CAL_LINK}
      style={{ width: "100%", overflow: "visible" }}
      config={{
        layout: "month_view",
        theme: "light",
        "ui.color-scheme": "light",
        // Opens times in a sheet/modal on small screens instead of a nested scrollbar
        useSlotsViewOnSmallScreen: "true",
      }}
    />
  );
}

function PracticeGame() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  // The page is prerendered, so the first question uses its fixed data order
  // (already mixed) to match the server HTML. Later questions and replays are
  // shuffled in event handlers.
  const [shuffledOptions, setShuffledOptions] = useState(
    () => PRACTICE_QUESTIONS[0].options,
  );

  const question = PRACTICE_QUESTIONS[index];
  const answered = selected !== null;
  const progressPct =
    ((index + (answered ? 1 : 0)) / PRACTICE_QUESTIONS.length) * 100;

  function choose(optionIndex: number) {
    if (answered) return;
    setSelected(optionIndex);
    if (shuffledOptions[optionIndex].correct) {
      setScore((s) => s + 1);
    }
  }

  function next() {
    if (index >= PRACTICE_QUESTIONS.length - 1) {
      setFinished(true);
      return;
    }
    const nextIndex = index + 1;
    setIndex(nextIndex);
    setShuffledOptions(shuffleOptions(PRACTICE_QUESTIONS[nextIndex].options));
    setSelected(null);
  }

  function reset() {
    setIndex(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
    setShuffledOptions(shuffleOptions(PRACTICE_QUESTIONS[0].options));
  }

  if (finished) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-white/60 p-6 sm:p-10">
        <SectionLabel>Result</SectionLabel>
        <h3 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          You got {score}/{PRACTICE_QUESTIONS.length}
        </h3>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--foreground-secondary)] sm:text-lg">
          {score >= 4
            ? "Strong start. I can help you turn this into steady progress through your CEFR level."
            : score >= 2
              ? "Nice baseline. Live lessons will lock in grammar and speaking for your official level."
              : "Totally normal starting point. A first lesson with me will show exactly where to begin."}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href="#booking"
            className="inline-flex items-center justify-center rounded-full bg-foreground px-6 py-3.5 text-sm font-semibold text-background transition hover:bg-[var(--accent-deep)]"
          >
            Book your lesson
          </a>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/60 px-6 py-3.5 text-sm font-semibold text-foreground transition hover:border-accent/40"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            Play again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white/60 p-6 sm:p-10">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-[var(--foreground-muted)]">
          Question {index + 1} / {PRACTICE_QUESTIONS.length}
        </p>
        <p className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-accent">
          {question.level}
        </p>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <h3 className="mt-8 font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
        {question.prompt}
      </h3>

      <div className="mt-6 grid gap-3">
        {shuffledOptions.map((option, optionIndex) => {
          const isSelected = selected === optionIndex;
          const showCorrect = answered && option.correct;
          const showWrong = answered && isSelected && !option.correct;

          return (
            <button
              key={`${question.prompt}-${option.text}`}
              type="button"
              onClick={() => choose(optionIndex)}
              disabled={answered}
              className={`rounded-xl border px-4 py-4 text-left text-base font-medium transition sm:px-5 ${
                showCorrect
                  ? "border-accent/40 bg-[var(--accent-soft)] text-accent"
                  : showWrong
                    ? "border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground-muted)] line-through"
                    : "border-[var(--border)] bg-white/70 text-foreground hover:border-accent/30"
              } ${answered ? "cursor-default" : "cursor-pointer"}`}
            >
              <span className="flex items-center justify-between gap-3">
                <span>{option.text}</span>
                {showCorrect && <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden />}
              </span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-6 flex flex-col gap-4 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-[var(--foreground-secondary)]">
            {question.tip}
          </p>
          <button
            type="button"
            onClick={next}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:bg-[var(--accent-deep)]"
          >
            {index >= PRACTICE_QUESTIONS.length - 1 ? "See results" : "Next"}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.question}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 py-5 text-left sm:py-6"
            >
              <span className="font-[family-name:var(--font-display)] text-xl font-medium text-foreground sm:text-2xl">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-accent transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden
              />
            </button>
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="pb-5 text-base leading-relaxed text-[var(--foreground-secondary)] sm:pb-6">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const ABOUT_PRINCIPLES = [
  {
    title: "Built around how you learn",
    body: "Educational psychology informs every lesson, so practice sticks.",
  },
  {
    title: "Conversation that feels real",
    body: "Speak from minute one; grammar shows up when it helps you.",
  },
  {
    title: "From A1 to C1",
    body: "Clear CEFR goals so you always know what “next level” means.",
  },
] as const;

const PRIMARY_BTN =
  "group inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition hover:bg-[var(--accent-deep)]";

function Section({
  id,
  index,
  label,
  title,
  intro,
  children,
}: {
  id: string;
  index: string;
  label: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 px-4 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 border-t border-[var(--border)] py-20 sm:py-28 lg:grid-cols-[200px_1fr] lg:gap-16">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--foreground-muted)]">
          <span className="text-accent">{index}</span>
          <span className="mx-2 text-[var(--border)]">/</span>
          {label}
        </p>
        <div className="min-w-0">
          <h2 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl font-medium leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {title}
          </h2>
          {intro && (
            <div className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--foreground-secondary)]">
              {intro}
            </div>
          )}
          <div className="mt-14">{children}</div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="organic-wash relative flex min-h-full flex-col overflow-x-hidden text-foreground">
      <header className="fixed top-0 z-50 w-full border-b border-[var(--border)] bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <a
            href="#top"
            className="min-w-0 shrink truncate font-[family-name:var(--font-display)] text-lg font-medium tracking-tight text-foreground"
          >
            Spanish with <span className="italic text-accent">Mónica</span>
          </a>

          <nav className="hidden items-center gap-5 md:flex lg:gap-8" aria-label="Primary">
            {NAV_LINKS.filter((l) => l.href !== "#booking").map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-sm text-[var(--foreground-secondary)] transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#booking"
              className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background transition hover:bg-[var(--accent-deep)]"
            >
              Book a lesson
            </a>
          </nav>

          <button
            type="button"
            className="inline-flex items-center justify-center p-2 text-foreground md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <nav
            className="flex flex-col border-t border-[var(--border)] px-4 py-3 md:hidden"
            aria-label="Mobile"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[var(--border)] py-3.5 font-[family-name:var(--font-display)] text-xl text-foreground last:border-b-0"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        <section className="relative px-4 pb-20 pt-36 sm:px-8 sm:pb-28 sm:pt-48">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.28em] text-accent">
              Online Spanish lessons · A1 – C1
            </p>
            <h1 className="animate-fade-up-delay-1 mt-8 font-[family-name:var(--font-display)] text-6xl font-medium leading-[0.98] tracking-tight text-foreground sm:text-7xl lg:text-8xl">
              Learn Spanish.
              <br />
              <span className="italic text-accent">Live it.</span>
            </h1>
            <p className="animate-fade-up-delay-2 mt-8 max-w-xl text-lg leading-relaxed text-[var(--foreground-secondary)] sm:text-xl">
              ¡Hola! I&apos;m Mónica, psychologist, Spanish teacher, and lifelong
              learner. Personal 1-on-1 lessons that feel natural and connected to real
              life.
            </p>
            <div className="animate-fade-up-delay-3 mt-10 flex flex-col items-center gap-4 sm:flex-row sm:gap-8">
              <a href="#booking" className={`${PRIMARY_BTN} px-8 py-4`}>
                Book your lesson
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </a>
              <a
                href="#practice"
                className="text-sm font-semibold text-foreground underline decoration-[var(--border)] decoration-2 underline-offset-8 transition hover:decoration-accent"
              >
                Try the free level quiz
              </a>
            </div>
          </div>

          <dl className="animate-fade-up-delay-3 mx-auto mt-24 grid max-w-4xl grid-cols-2 border-y border-[var(--border)] sm:grid-cols-4">
            {[
              { k: "Format", v: "1-on-1 online" },
              { k: "Length", v: "60 minutes" },
              { k: "Levels", v: "A1 to C1" },
              { k: "From", v: "$350 MXN" },
            ].map(({ k, v }, i) => (
              <div
                key={k}
                className={`px-4 py-6 text-center ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""} border-[var(--border)]`}
              >
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--foreground-muted)]">
                  {k}
                </dt>
                <dd className="mt-2 font-[family-name:var(--font-display)] text-xl text-foreground sm:text-2xl">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <Section
          id="booking"
          index="01"
          label="Book"
          title={
            <>
              Pick a time. <span className="italic text-accent">Start speaking.</span>
            </>
          }
          intro={
            <>
              <p>
                Choose a slot below. You’ll get a Google Calendar invite and Google Meet
                link automatically.
              </p>
              <p className="mt-4 border-l-2 border-accent pl-4 text-base text-[var(--foreground-muted)]">
                After you book, I&apos;ll confirm on WhatsApp. Payment is by transfer or in
                person. Nothing is charged online.
              </p>
            </>
          }
        >
          <div className="overflow-visible rounded-2xl border border-[var(--border)] bg-white p-1 sm:p-2">
            <CalBooking />
          </div>
        </Section>

        <Section
          id="about"
          index="02"
          label="About"
          title={
            <>
              Spanish, <span className="italic text-accent">naturally.</span>
            </>
          }
          intro={
            <>
              <p>
                ¡Hola! I&apos;m Mónica. I create personalized Spanish lessons that feel
                natural, practical, and connected to real life, whether you&apos;re beginning
                your journey or looking to speak with more confidence and ease.
              </p>
              <p className="mt-4">
                With a background in educational psychology and learning processes, I
                design lessons around the way you learn best, so what you practice
                actually sticks.
              </p>
            </>
          }
        >
          <figure className="max-w-3xl border-l-2 border-accent pl-6 sm:pl-10">
            <blockquote className="font-[family-name:var(--font-display)] text-2xl italic leading-snug text-foreground sm:text-3xl">
              “Language is more than grammar. It&apos;s a way of connecting, exploring, and
              experiencing the world.”
            </blockquote>
            <figcaption className="mt-5 text-sm text-[var(--foreground-muted)]">
              Mónica Ramírez · Psychologist &amp; Spanish teacher
            </figcaption>
          </figure>

          <dl className="mt-16 grid border-t border-[var(--border)] sm:grid-cols-3">
            {ABOUT_PRINCIPLES.map(({ title, body }, i) => (
              <div
                key={title}
                className={`border-b border-[var(--border)] py-6 sm:border-b-0 sm:py-8 ${
                  i > 0 ? "sm:border-l sm:pl-8" : ""
                } ${i < 2 ? "sm:pr-8" : ""}`}
              >
                <dt className="font-semibold text-foreground">{title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
                  {body}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          id="how"
          index="03"
          label="Lessons"
          title="What an hour with me looks like."
          intro="Simple, personal, and focused on speaking, so Spanish becomes something you live, not only study."
        >
          <ol className="grid gap-10 sm:grid-cols-3 sm:gap-8">
            {LESSON_STEPS.map((item) => (
              <li key={item.step} className="border-t border-foreground pt-6">
                <p className="font-[family-name:var(--font-display)] text-5xl font-light italic text-accent">
                  {item.step}
                </p>
                <h3 className="mt-6 text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-base">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          id="levels"
          index="04"
          label="Levels"
          title="Official CEFR path. A1 to C1."
          intro="CEFR stands for the Common European Framework of Reference for Languages, the same scale used by schools, employers, and official exams worldwide, turned into practical 1-on-1 lessons."
        >
          <ol className="border-t border-[var(--border)]">
            {CEFR_LEVELS.map((level) => (
              <li
                key={level.code}
                className="group grid grid-cols-[4.5rem_1fr] gap-x-6 gap-y-1 border-b border-[var(--border)] py-6 transition-colors hover:bg-white/50 sm:grid-cols-[6rem_14rem_1fr] sm:items-baseline sm:py-8"
              >
                <p className="row-span-2 font-[family-name:var(--font-display)] text-4xl font-medium text-accent sm:row-span-1 sm:text-5xl">
                  {level.code}
                </p>
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
                  {level.name}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-base">
                  {level.body}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          id="practice"
          index="05"
          label="Practice"
          title="Try a few level-based questions."
          intro="Five quick choices from A1 to B1. No account needed, just a taste of the Spanish I teach in real lessons."
        >
          <div className="max-w-3xl">
            <PracticeGame />
          </div>
        </Section>

        <Section
          id="packages"
          index="06"
          label="Packages"
          title="Simple pricing. Clear next steps."
          intro="Book one lesson anytime, or save with a pack of five or ten. Prices in Mexican pesos."
        >
          <div className="grid overflow-hidden rounded-2xl border border-[var(--border)] lg:grid-cols-3">
            {PACKAGES.map((pkg, i) => (
              <article
                key={pkg.name}
                className={`flex flex-col p-7 sm:p-9 ${
                  i > 0 ? "border-t border-[var(--border)] lg:border-l lg:border-t-0" : ""
                } ${pkg.highlighted ? "bg-[var(--accent-deep)] text-white" : "bg-white/50"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-medium">
                    {pkg.name}
                  </h3>
                  {pkg.highlighted && (
                    <span className="rounded-full border border-white/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
                      Best value
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-sm ${
                    pkg.highlighted ? "text-white/70" : "text-[var(--foreground-muted)]"
                  }`}
                >
                  {pkg.duration}
                </p>
                <p className="mt-8 font-[family-name:var(--font-display)] text-5xl font-medium tracking-tight">
                  {pkg.price}
                  <span
                    className={`ml-2 font-sans text-sm font-medium ${
                      pkg.highlighted ? "text-white/70" : "text-[var(--foreground-muted)]"
                    }`}
                  >
                    MXN
                  </span>
                </p>
                <p
                  className={`mt-2 text-sm ${
                    pkg.highlighted ? "text-white/70" : "text-[var(--foreground-muted)]"
                  }`}
                >
                  {pkg.priceNote}
                </p>
                <p
                  className={`mt-6 flex-1 text-sm leading-relaxed ${
                    pkg.highlighted ? "text-white/85" : "text-[var(--foreground-secondary)]"
                  }`}
                >
                  {pkg.description}
                </p>
                <ul
                  className={`mt-6 space-y-2.5 border-t pt-6 ${
                    pkg.highlighted ? "border-white/20" : "border-[var(--border)]"
                  }`}
                >
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          pkg.highlighted ? "text-[var(--blush)]" : "text-accent"
                        }`}
                        aria-hidden
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a
                  href="#booking"
                  className={`mt-8 inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition ${
                    pkg.highlighted
                      ? "bg-white text-[var(--accent-deep)] hover:bg-[var(--accent-soft)]"
                      : "border border-foreground text-foreground hover:bg-foreground hover:text-background"
                  }`}
                >
                  {pkg.cta}
                </a>
              </article>
            ))}
          </div>
        </Section>

        <Section id="faq" index="07" label="FAQ" title="Quick answers.">
          <div className="max-w-3xl">
            <FaqAccordion />
          </div>
        </Section>

        <section className="px-4 sm:px-8">
          <div className="mx-auto max-w-7xl border-t border-[var(--border)] py-24 text-center sm:py-32">
            <p className="font-[family-name:var(--font-display)] text-5xl font-medium leading-[1.05] tracking-tight text-foreground sm:text-7xl">
              ¿Empezamos?
            </p>
            <p className="mx-auto mt-5 max-w-md text-lg text-[var(--foreground-secondary)]">
              Your first conversation in Spanish is one booking away.
            </p>
            <a href="#booking" className={`${PRIMARY_BTN} mt-10 px-8 py-4`}>
              Book your lesson
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </a>
          </div>
        </section>
      </main>

      {/* Sticky mobile booking bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border)] bg-background/95 px-4 py-3 backdrop-blur-md md:hidden">
        <a href="#booking" className={`${PRIMARY_BTN} w-full`}>
          Book your lesson
          <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </div>

      <footer className="bg-foreground px-4 py-16 pb-28 text-background sm:px-8 md:pb-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 lg:flex-row lg:justify-between">
          <div>
            <p className="font-[family-name:var(--font-display)] text-2xl font-medium">
              Spanish with <span className="italic text-[var(--blush)]">Mónica</span>
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-background/60">
              Personalized Spanish with Mónica, psychologist, teacher, and lifelong learner.
              Lessons that feel natural, from A1 to C1.
            </p>
          </div>

          <div className="flex flex-col gap-10 sm:flex-row sm:gap-20">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-background/50">
                Contact
              </p>
              <div className="mt-4 flex flex-col gap-3">
                <a
                  href="mailto:monica@spanishteacher.mx"
                  className="inline-flex items-center gap-2 text-sm text-background/85 transition hover:text-background"
                >
                  <Mail className="h-4 w-4" aria-hidden />
                  monica@spanishteacher.mx
                </a>
                <a
                  href="tel:+529511451717"
                  className="inline-flex items-center gap-2 text-sm text-background/85 transition hover:text-background"
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  +52 951 145 1717
                </a>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-background/50">
                Explore
              </p>
              <ul className="mt-4 grid grid-cols-2 gap-x-10 gap-y-2">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-sm text-background/85 transition hover:text-background"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <p className="mx-auto mt-14 max-w-7xl border-t border-background/15 pt-6 text-xs text-background/50">
          © {new Date().getFullYear()} Spanish with Mónica. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
