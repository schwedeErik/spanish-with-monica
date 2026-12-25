"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const addressOf = (to: string) => `${BASE}/${to ? `${to}/` : ""}`;

/** Scrolls to a section when it is on this page, otherwise opens its address. */
export function Go({ to, onClick, ...rest }: { to: string } & Omit<ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      {...rest}
      href={to ? `/${to}/` : "/"}
      onClick={(event) => {
        onClick?.(event);
        if (to === "oaxaca" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = document.getElementById(to || "top");
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView();
        target.focus({ preventScroll: true });
        window.history.replaceState(null, "", addressOf(to));
      }}
    />
  );
}
