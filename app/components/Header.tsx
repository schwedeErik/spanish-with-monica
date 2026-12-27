"use client";

import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { NAV, SECTIONS } from "../content";
import { toggleTime, useTime } from "../lib/time";
import { addressOf, Go } from "./Go";
import { Logo } from "./Logo";

const isAddress = (id: string) => id === "" || (SECTIONS as readonly string[]).includes(id);

function TimeSwitch() {
  const time = useTime();
  const label = time === "day" ? "Switch to evening" : "Switch to daytime";
  return (
    <button type="button" className="time" onClick={toggleTime} aria-label={label} title={label}>
      {time === "day" ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </button>
  );
}

/** `at` names the current page. On the home page, the address in the browser follows the scroll instead. */
export function Header({ at }: { at?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (at) return;
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    const root = document.documentElement;
    let settle: ReturnType<typeof setTimeout> | undefined;

    const locate = () => {
      let id = "";
      for (const s of sections) if (s.getBoundingClientRect().top < window.innerHeight * 0.45) id = s.id;
      return id;
    };
    const onScroll = () => {
      const id = locate();
      if (id === root.dataset.at) return;
      root.dataset.at = id;
      // Wait until the scroll settles: browsers limit how often the address may change.
      clearTimeout(settle);
      if (isAddress(id)) settle = setTimeout(() => window.history.replaceState(null, "", addressOf(id)), 250);
    };

    root.dataset.at = locate();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      delete root.dataset.at;
    };
  }, [at]);

  return (
    <header className="bar">
      <div className="wrap">
        <Go to="" className="home" onClick={() => setOpen(false)}>
          <Logo />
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
