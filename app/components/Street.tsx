"use client";

import Image from "next/image";
import { useEffect, type CSSProperties } from "react";
import moon from "../art/moon.webp";
import sun from "../art/sun.webp";
import { DOORS } from "../content";
import { toggleTime, useTime } from "../lib/time";
import { Go } from "./Go";

// The order in which the houses switch their lights on.
const LIGHTS = [2, 0, 4, 1, 3];
const v = (vars: Record<string, number>) => vars as CSSProperties;

/** The street is painted twice: wide, and upright for phones. The CSS picks one and knows where its doors are. */
export function Street() {
  const time = useTime();

  useEffect(() => {
    // Fetch the other time of day once the page is idle, so the switch is instant.
    const warm = setTimeout(() => document.documentElement.classList.add("warm"), 4000);
    return () => clearTimeout(warm);
  }, []);

  return (
    <div className="stage">
      <div className="scene">
        <div className="day" role="img" aria-label="A painted Oaxacan street with spanishteacher.mx lettered on one of its walls. Each of the five doors leads to a part of this site." />
        <div className="evening" />
        {LIGHTS.map((order, i) => (
          <div key={i} className="lit" style={v({ "--i": i, "--n": order })} />
        ))}
      </div>
      <button
        type="button"
        className="orb"
        onClick={toggleTime}
        aria-label={time === "day" ? "Let the sun set" : "Let the sun rise"}
        title={time === "day" ? "Let the sun set" : "Let the sun rise"}
      >
        <Image src={sun} alt="" className="sun" loading="eager" />
        <Image src={moon} alt="" className="moon" loading="eager" />
      </button>
      {DOORS.map(({ to, label }, i) => (
        <Go key={to} to={to} className="door" style={v({ "--i": i })} aria-label={label}>
          <span className="leaf" />
          <span className="mat" aria-hidden="true">
            /{to}
          </span>
        </Go>
      ))}
    </div>
  );
}
