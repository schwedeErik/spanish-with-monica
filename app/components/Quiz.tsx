"use client";

import { useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { QUIZ, type QuizOption } from "../content";
import { Go } from "./Go";

function shuffle(options: QuizOption[]) {
  const copy = [...options];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function Quiz() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  // The page is prerendered, so the first question keeps its fixed order to match
  // the server HTML. Later questions and replays are shuffled in event handlers.
  const [options, setOptions] = useState(() => QUIZ[0].options);

  const question = QUIZ[index];
  const answered = selected !== null;

  function choose(i: number) {
    if (answered) return;
    setSelected(i);
    if (options[i].correct) setScore((s) => s + 1);
  }
  function show(i: number) {
    setIndex(i);
    setOptions(shuffle(QUIZ[i].options));
    setSelected(null);
  }
  function restart() {
    setScore(0);
    setFinished(false);
    show(0);
  }

  if (finished) {
    return (
      <div className="quiz" aria-live="polite">
        <h3>
          You got {score} of {QUIZ.length}
        </h3>
        <p>
          {score >= 4
            ? "Strong start. I can help you turn this into steady progress."
            : score >= 2
              ? "Nice baseline. Live lessons will lock in your grammar and speaking."
              : "Totally normal starting point. A first lesson will show exactly where to begin."}
        </p>
        <div className="acts">
          <Go to="book" className="btn">
            Book your lesson
          </Go>
          <button type="button" className="link" onClick={restart}>
            <RotateCcw aria-hidden /> Play again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz">
      <p className="count">
        Question {index + 1} of {QUIZ.length}, level {question.level}
      </p>
      <progress max={QUIZ.length} value={index + (answered ? 1 : 0)} aria-label="Quiz progress" />
      <h3>{question.prompt}</h3>
      <div className="answers">
        {options.map((option, i) => (
          <button
            key={option.text}
            type="button"
            lang="es"
            onClick={() => choose(i)}
            disabled={answered}
            data-state={!answered ? undefined : option.correct ? "right" : selected === i ? "wrong" : "rest"}
          >
            {option.text}
            {answered && option.correct && <Check aria-label="Correct" />}
          </button>
        ))}
      </div>
      <div className="after" aria-live="polite">
        {answered && (
          <>
            <p>{question.tip}</p>
            <button type="button" className="btn" onClick={() => (index + 1 < QUIZ.length ? show(index + 1) : setFinished(true))}>
              {index + 1 < QUIZ.length ? "Next" : "See result"} <ArrowRight aria-hidden />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
