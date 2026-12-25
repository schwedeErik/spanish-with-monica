// All words and facts on the site live here, so they can be changed without touching the design.

export const DOMAIN = "spanishteacher.mx";
export const SITE_URL = `https://${DOMAIN}`;

export const CONTACT = {
  email: "monica@spanishteacher.mx",
  phone: "+52 951 145 1717",
  phoneHref: "tel:+529511451717",
};

// Mónica's photo. To use the real one: save it as public/monica.jpg (portrait,
// at least 900 px wide), set src to "/monica.jpg" and standIn to false.
// While standIn is true the photo shows in `npm run dev` only. The published
// site shows a painted, closed window instead.
export const PORTRAIT = {
  src: "/monica-stand-in.jpg",
  standIn: true,
};

// Each of these is a section on the home page and also a real address,
// e.g. spanishteacher.mx/levels
export const SECTIONS = ["monica", "lessons", "levels", "prices", "book"] as const;
export type SectionId = (typeof SECTIONS)[number];

export const NAV = [
  { to: "monica", label: "Mónica" },
  { to: "lessons", label: "Lessons" },
  { to: "levels", label: "Levels" },
  { to: "oaxaca", label: "Oaxaca" },
  { to: "prices", label: "Prices" },
] as const;

export const DOORS = [
  { to: "lessons", label: "Lessons" },
  { to: "levels", label: "Levels" },
  { to: "oaxaca", label: "Oaxaca" },
  { to: "prices", label: "Prices" },
  { to: "book", label: "Book" },
] as const;

export const STEPS = [
  {
    title: "Knock",
    body: "Your first lesson starts with a light conversation, so we know where you are and where you want to go.",
  },
  {
    title: "Step in",
    body: "We speak from minute one: real dialogue, grammar when you need it, always tied to everyday life.",
  },
  {
    title: "Stay a while",
    body: "I design each class around how you learn best, so you always know what to practice before we meet again.",
  },
];

export const LEVELS = [
  { code: "A1", name: "Beginner", body: "Greetings, introductions, everyday words and simple sentences." },
  { code: "A2", name: "Elementary", body: "Routines, past events, plans and short conversations." },
  { code: "B1", name: "Intermediate", body: "Opinions, stories, and most travel and work situations." },
  { code: "B2", name: "Upper intermediate", body: "More fluency, real arguments and fast conversations." },
  { code: "C1", name: "Advanced", body: "Nuance, precise words, and sounding natural under pressure." },
];

export const KEYS = [
  { name: "One key", price: "$500", detail: "1 lesson of 60 minutes", note: "Try it and see", cta: "Book one lesson" },
  { name: "Five keys", price: "$2,000", detail: "5 lessons, $400 each", note: "Save $100 per lesson", cta: "Book five lessons" },
  { name: "Ten keys", price: "$3,500", detail: "10 lessons, $350 each", note: "Save $150 per lesson", cta: "Book ten lessons" },
];

export const FAQ = [
  {
    question: "What Spanish levels do you teach?",
    answer: "A1 through C1. In our first lesson we’ll chat so I can place you at the right level and build from there.",
  },
  {
    question: "How do I join online classes?",
    answer:
      "When you book, you’ll get a Google Calendar invite with a Google Meet link. Just click the Meet link at class time. No extra software needed.",
  },
  {
    question: "How does payment work?",
    answer: "Nothing is charged online. After you book, I’ll confirm on WhatsApp. You can pay by transfer or in person.",
  },
  {
    question: "What is the cancellation policy?",
    answer:
      "Life happens. Please reschedule or cancel at least 12 hours ahead so I can free the slot. Late cancellations may forfeit the session.",
  },
];

export type QuizOption = { text: string; correct: boolean };
export const QUIZ: { level: string; prompt: string; options: QuizOption[]; tip: string }[] = [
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

// Shown on /oaxaca until the first story is published. The stories themselves are written
// at /write and saved in content/oaxaca.
export const GUIDE_PROMISES = [
  { title: "Is it worth it?", body: "A straight yes or no, and who it’s for." },
  { title: "What would I skip?", body: "Bad timing, long lines, and the things only visitors pay for." },
  { title: "What do I say?", body: "The few Spanish sentences that make the visit better." },
];
