"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import dayStreet from "../art/day-street.webp";
import moon from "../art/moon.webp";
import sun from "../art/sun.webp";
import { DOORS } from "../content";
import { paintIn } from "../lib/paint-in";
import { toggleTime, useTime } from "../lib/time";
import { Go } from "./Go";

// The order in which the houses switch their lights on.
const LIGHTS = [2, 0, 4, 1, 3];
const peek = (id: string) => window.dispatchEvent(new CustomEvent("peek", { detail: id }));
const v = (vars: Record<string, number>) => vars as CSSProperties;

export function Street() {
  const walk = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const time = useTime();

  useEffect(() => {
    const w = walk.current;
    if (w) w.scrollLeft = w.scrollWidth * 0.37 - w.clientWidth / 2; // phones start at the painted address
    // Fetch the other time of day once the page is idle, so the switch is instant.
    const warm = setTimeout(() => document.documentElement.classList.add("warm"), 4000);
    const stop = scene.current ? paintIn(scene.current, dayStreet.src) : undefined;
    return () => {
      clearTimeout(warm);
      stop?.();
    };
  }, []);

  return (
    <div className="walk" ref={walk}>
      <div className="stage">
        <div className="scene" ref={scene}>
          <div className="day" role="img" aria-label="A painted Oaxacan street with five houses, one with spanishteacher.mx lettered on its wall. Each door leads to a part of this site." />
          <div className="ink" />
          <div className="evening" />
          {LIGHTS.map((order, i) => (
            <div key={i} className="lit" style={v({ "--i": i, "--n": order })} />
          ))}
        </div>
        <div className="sky">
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
        </div>
        {DOORS.map(({ to, label }, i) => (
          <Go
            key={to}
            to={to}
            className="door"
            style={v({ "--i": i })}
            aria-label={label}
            onPointerEnter={() => peek(to)}
            onPointerLeave={() => peek("")}
            onFocus={() => peek(to)}
            onBlur={() => peek("")}
          >
            <span className="leaf" />
            <span className="mat" aria-hidden="true">
              /{to}
            </span>
          </Go>
        ))}
      </div>
    </div>
  );
}
