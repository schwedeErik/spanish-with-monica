import Image from "next/image";
import dayDoor from "../art/day-door.webp";
import daySprig from "../art/day-sprig.webp";
import duskDoor from "../art/dusk-door.webp";
import duskSprig from "../art/dusk-sprig.webp";
import { PORTRAIT } from "../content";
import { Painting } from "./Painting";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Mónica’s photo with one branch of bougainvillea. With the photo switched off: an open door and two chairs. */
export function Portrait() {
  if (!PORTRAIT.show)
    return (
      <div className="portrait door-ajar">
        <Painting day={dayDoor} dusk={duskDoor} />
      </div>
    );
  return (
    <div className="portrait">
      <div className="photo">
        <Image
          src={`${BASE}${PORTRAIT.src}`}
          alt={PORTRAIT.alt}
          fill
          sizes="(max-width: 900px) 90vw, 30rem"
        />
      </div>
      <Painting day={daySprig} dusk={duskSprig} className="sprig" />
    </div>
  );
}
