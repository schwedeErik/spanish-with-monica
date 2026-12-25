import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { DOMAIN, SITE_URL } from "./content";
import { TIME_SCRIPT } from "./lib/time-script";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

const title = "Spanish opens doors | Lessons with Mónica";
const description =
  "Live one-to-one Spanish lessons with Mónica, a psychologist and Spanish teacher from Mexico. From A1 to C1, natural, practical and connected to real life.";
const images = [{ url: "/og.jpg?v=12", width: 1200, height: 630, alt: "A painted Oaxacan street and the words Spanish opens doors" }];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${DOMAIN}` },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: "/", siteName: DOMAIN, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The script below sets data-time and the sketch class before React loads.
    <html lang="en" data-time="day" data-scroll-behavior="smooth" className={bricolage.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TIME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
