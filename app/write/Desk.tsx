"use client";

import dynamic from "next/dynamic";

// Drafts and the session live in this browser, so there is nothing to prerender.
export const Desk = dynamic(() => import("./Writer").then((m) => m.Writer), { ssr: false });
