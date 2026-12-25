// A story while it is being written. Every change is kept on this device until it is published.
import { CATEGORIES, type Block, type Entry, type EntryInput } from "../lib/entry";
import { memory } from "./service";

/** `key` keeps a part in place on screen while parts are moved around */
export type Part = Block & { key: string };
export type Draft = {
  /** Set when a published story is being changed */
  slug?: string;
  basedOn?: string;
  entry: Omit<EntryInput, "blocks"> & { blocks: Part[] };
};

const place = (slug?: string) => `blog-draft:${slug ?? ""}`;
export const newKey = () => Math.random().toString(36).slice(2);
export const part = (block: Block): Part => ({ ...block, key: newKey() });

export const blankDraft = (): Draft => ({
  entry: { title: "", summary: "", category: CATEGORIES[0], blocks: [part({ type: "text", text: "" })] },
});
export function draftOf(entry: Entry): Draft {
  const { slug, updated, title, summary, category, verdict, map, cover, blocks } = entry;
  return { slug, basedOn: updated, entry: { title, summary, category, verdict, map, cover, blocks: blocks.map(part) } };
}

export function storedDraft(slug?: string): Draft | undefined {
  try {
    const draft = JSON.parse(memory.get(place(slug)) ?? "") as Draft;
    return Array.isArray(draft.entry.blocks) ? draft : undefined;
  } catch {
    return undefined;
  }
}
export const storeDraft = (draft: Draft) => memory.set(place(draft.slug), JSON.stringify(draft));
export const forgetDraft = (slug?: string) => memory.remove(place(slug));
