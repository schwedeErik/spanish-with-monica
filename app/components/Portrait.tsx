import Image from "next/image";
import dayPane from "../art/day-pane.webp";
import dayWindow from "../art/day-window.webp";
import duskPane from "../art/dusk-pane.webp";
import duskWindow from "../art/dusk-window.webp";
import { PORTRAIT } from "../content";
import { Painting } from "./Painting";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const showPhoto = !PORTRAIT.standIn || process.env.NODE_ENV === "development";

/** Mónica at a painted window. Without a real photo the window stays closed. */
export function Portrait() {
  return (
    <div className="window">
      <div className="view">
        {showPhoto ? (
          <Image
            src={`${BASE}${PORTRAIT.src}`}
            alt={PORTRAIT.standIn ? "Stand-in for Mónica’s portrait" : "Mónica Ramírez"}
            fill
            sizes="(max-width: 900px) 60vw, 26rem"
          />
        ) : (
          <Painting day={dayPane} dusk={duskPane} />
        )}
      </div>
      <Painting day={dayWindow} dusk={duskWindow} className="frame" />
      {showPhoto && PORTRAIT.standIn && <p className="tag">Stand-in photo, only visible locally</p>}
    </div>
  );
}
