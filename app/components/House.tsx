import dayA from "../art/day-stories.webp";
import dayB from "../art/day-stories-2.webp";
import dayClosed from "../art/day-stories-closed.webp";
import duskA from "../art/dusk-stories.webp";
import duskB from "../art/dusk-stories-2.webp";
import duskClosed from "../art/dusk-stories-closed.webp";
import type { Category } from "../lib/entry";
import { Slice } from "./Painting";

const A = { day: dayA, dusk: duskA };
const B = { day: dayB, dusk: duskB };
const HOUSES: Record<Category, { art: typeof A; index: number }> = {
  "Food and drink": { art: A, index: 0 },
  Crafts: { art: A, index: 1 },
  "Day trips": { art: A, index: 2 },
  Places: { art: B, index: 0 },
  Festivals: { art: B, index: 1 },
  "Good to know": { art: B, index: 2 },
};

/** Every category has its own open door. It stands in when a story has no photo. */
export function House({ category }: { category: Category }) {
  const { art, index } = HOUSES[category];
  return (
    <div className="house">
      <Slice {...art} index={index} of={3} />
    </div>
  );
}

/** A closed door with a “freshly painted” sign, for stories that are still to come. */
export function WetDoor({ index }: { index: number }) {
  return (
    <div className="place" aria-hidden="true">
      <div className="house">
        <Slice day={dayClosed} dusk={duskClosed} index={index % 3} of={3} />
        <span className="wet" lang="es">
          Recién pintado
        </span>
      </div>
    </div>
  );
}
