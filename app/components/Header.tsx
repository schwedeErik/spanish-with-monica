"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { DOMAIN, NAV, SECTIONS } from "../content";
import { toggleTime, useOaxacaClock, useTime } from "../lib/time";
import { addressOf, Go } from "./Go";
import { Logo } from "./Logo";

const isAddress = (id: string) => id === "" || (SECTIONS as readonly string[]).includes(id);

function TimeSwitch() {
  const time = useTime();
  const clock = useOaxacaClock();
  const label = time === "day" ? "Switch to evening" : "Switch to daytime";
  return (
    <button type="button" className="time" onClick={toggleTime} aria-label={label} title={label}>
      {time === "day" ? <Sun aria-hidden /> : <Moon aria-hidden />}
      <span className="clock">{clock && `${clock} in Oaxaca`}</span>
    </button>
  );
}

/** `at` pins the address on pages of their own; on the home page it follows the scroll. */
export function Header({ at }: { at?: string }) {
  const path = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (at) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    let here = "";
    let shown = "";
    let typing: ReturnType<typeof setInterval> | undefined;
    let settle: ReturnType<typeof setTimeout> | undefined;

    const type = (word: string) => {
      const el = path.current;
      if (!el || shown === word) return;
      shown = word;
      clearInterval(typing);
      if (calm || !word) {
        el.textContent = word;
        return;
      }
      let n = 0;
      typing = setInterval(() => {
        n += 1;
        el.textContent = word.slice(0, n);
        if (n >= word.length) clearInterval(typing);
      }, 38);
    };
    const locate = () => {
      let id = "";
      for (const s of sections) if (s.getBoundingClientRect().top < window.innerHeight * 0.45) id = s.id;
      return id;
    };
    const arrive = (id: string) => {
      here = id;
      document.documentElement.dataset.at = id;
      type(id);
    };
    const onScroll = () => {
      const id = locate();
      if (id === here) return;
      arrive(id);
      // Wait until the scroll settles: browsers limit how often the address may change.
      clearTimeout(settle);
      if (isAddress(id)) settle = setTimeout(() => window.history.replaceState(null, "", addressOf(id)), 250);
    };
    // Hovering a door in the street previews its address.
    const onPeek = (e: Event) => type((e as CustomEvent<string>).detail || here);

    arrive(locate());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("peek", onPeek);
    return () => {
      clearInterval(typing);
      clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("peek", onPeek);
      delete document.documentElement.dataset.at;
    };
  }, [at]);

  return (
    <header className="bar">
      <div className="wrap">
        <Go to="" className="home" aria-label={`${DOMAIN}, home`}>
          <Logo path={at} pathRef={path} />
        </Go>
        <nav aria-label="Main" id="menu" className={open ? "open" : undefined}>
          {NAV.map(({ to, label }) => (
            <Go key={to} to={to} onClick={() => setOpen(false)} aria-current={at === to ? "page" : undefined}>
              {label}
            </Go>
          ))}
        </nav>
        <TimeSwitch />
        <Go to="book" className="btn">
          Book a lesson
        </Go>
        <button
          type="button"
          className="burger"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
    </header>
  );
}
