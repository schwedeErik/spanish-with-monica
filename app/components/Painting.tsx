import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";

type Props = { day: StaticImageData; dusk: StaticImageData; alt?: string; className?: string };

/** One picture, painted twice. CSS shows the one for the current time of day; the other isn't downloaded. */
export function Painting({ day, dusk, alt = "", className = "" }: Props) {
  return (
    <>
      <Image src={day} alt={alt} className={`only-day ${className}`} />
      <Image src={dusk} alt={alt} className={`only-dusk ${className}`} />
    </>
  );
}

/** Part `index` of a wide painting cut into `of` equal columns, so it lines up side by side and stacks on phones. */
export function Slice({ index, of, className = "", ...art }: Props & { index: number; of: number }) {
  return (
    <div className={`slice ${className}`} style={{ "--k": index, "--of": of } as CSSProperties}>
      <Painting {...art} />
    </div>
  );
}
