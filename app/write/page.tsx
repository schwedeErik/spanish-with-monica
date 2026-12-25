import type { Metadata } from "next";
import { Desk } from "./Desk";
import "./write.css";

// Mónica's writing desk. It isn't linked anywhere: she opens spanishteacher.mx/write
export const metadata: Metadata = {
  title: "Write",
  robots: { index: false, follow: false },
  alternates: { canonical: "/write/" },
};

export default function WritePage() {
  return <Desk />;
}
