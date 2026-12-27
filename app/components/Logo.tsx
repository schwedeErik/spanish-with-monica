import { BRAND } from "../content";

/** The mark: an “m” built from two doorways, the second one ajar with the light on. */
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 105 64" aria-hidden="true">
      <path d="M52.500 64V30a22.500 22.500 0 0 1 45 0V64Z" fill="var(--lamp)" />
      <path d="M52.500 64V30L72.600 33V57Z" fill="var(--leaf)" />
      <path
        d="M7.500 64V30a22.500 22.500 0 0 1 45 0V64M52.500 64V30a22.500 22.500 0 0 1 45 0V64"
        fill="none"
        stroke="var(--frame)"
        strokeWidth="15"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <Mark />
      {BRAND}
    </span>
  );
}
