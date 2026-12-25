"use client";

import { useEffect } from "react";

/** Typing spanishteacher.mx/levels lands directly at that door. */
export function StartAt({ id }: { id: string }) {
  useEffect(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, [id]);
  return null;
}
