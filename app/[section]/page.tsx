import type { Metadata } from "next";
import { Home } from "../components/Home";
import { SECTIONS, type SectionId } from "../content";

// spanishteacher.mx/lessons, /levels, /prices … open the home page at that door.
export const dynamicParams = false;
export const generateStaticParams = () => SECTIONS.map((section) => ({ section }));
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Page({ params }: { params: Promise<{ section: SectionId }> }) {
  return <Home startAt={(await params).section} />;
}
