import type { Ref } from "react";

/** The "m" of .mx is two doorways, the second one ajar with the light on. */
export function DoorM() {
  return (
    <svg className="m" viewBox="0 0 105 64" aria-hidden="true">
      <path d="M52.500 64V30a22.500 22.500 0 0 1 45 0V64Z" fill="var(--lamp)" />
      <path d="M52.500 64V30L72.600 33V57Z" fill="var(--leaf)" />
      <path
        d="M7.500 64V30a22.500 22.500 0 0 1 45 0V64M52.500 64V30a22.500 22.500 0 0 1 45 0V64"
        fill="none"
        stroke="currentColor"
        strokeWidth="15"
      />
    </svg>
  );
}

export function Logo({ path = "", pathRef }: { path?: string; pathRef?: Ref<HTMLSpanElement> }) {
  return (
    <span className="logo" aria-hidden="true">
      spanishteacher.
      <DoorM />x
      <span className="path" ref={pathRef}>
        {path}
      </span>
    </span>
  );
}
