import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "../../components/Footer";
import { Go } from "../../components/Go";
import { Header } from "../../components/Header";
import { photoPath, Story } from "../../components/Story";
import { StoryRow } from "../../components/StoryCard";
import { allEntries } from "../../lib/entries";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export async function generateStaticParams() {
  const entries = await allEntries();
  // The export needs at least one address, so an empty blog gets one that shows “not found”.
  return entries.length ? entries.map(({ slug }) => ({ slug })) : [{ slug: "_" }];
}

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return (await allEntries()).find((e) => e.slug === slug);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const entry = await find(props);
  if (!entry) return {};
  const { title, summary: description, slug, cover, date, updated } = entry;
  const url = `/oaxaca/${slug}/`;
  const images = cover ? [{ url: photoPath(cover), width: cover.w, height: cover.h, alt: cover.alt }] : ["/og.jpg?v=12"];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, type: "article", url, publishedTime: date, modifiedTime: updated, images },
    twitter: { card: "summary_large_image", title, description, images },
    // The writing page looks for this to know when a change has reached the site.
    other: { "story-version": updated },
  };
}

export default async function StoryPage(props: Props) {
  const entry = await find(props);
  if (!entry) notFound();
  const others = (await allEntries()).filter((e) => e.slug !== entry.slug);
  const related = others.filter((e) => e.category === entry.category);
  const more = [...new Set([...related, ...others])].slice(0, 3);
  return (
    <>
      <Header at="oaxaca" />
      <main>
        <Story entry={entry} date={entry.date} />
        <section className="more">
          <div className="wrap">
            <div className="acts">
              <Go to="book" className="btn">
                Learn the Spanish before you fly
              </Go>
              <Go to="oaxaca" className="link">
                All Oaxaca stories
              </Go>
            </div>
            {more.length > 0 && <h2>Knock on another door</h2>}
          </div>
          {more.length > 0 && <StoryRow entries={more} fill={false} />}
        </section>
      </main>
      <Footer />
    </>
  );
}
