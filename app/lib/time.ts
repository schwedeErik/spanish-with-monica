import { useSyncExternalStore } from "react";

export type Time = "day" | "dusk";

function subscribeTime(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-time"] });
  return () => observer.disconnect();
}
const readTime = (): Time => (document.documentElement.dataset.time === "dusk" ? "dusk" : "day");

export const useTime = () => useSyncExternalStore(subscribeTime, readTime, (): Time => "day");

export function toggleTime() {
  const next: Time = readTime() === "day" ? "dusk" : "day";
  document.documentElement.dataset.time = next;
  try {
    sessionStorage.setItem("time", next);
  } catch {
    // Private mode: the choice simply isn't remembered.
  }
}
