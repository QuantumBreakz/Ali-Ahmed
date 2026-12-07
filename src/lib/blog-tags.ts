import { tagPages } from "../data/tags";

export const blogTagKey = (tag: string) => tag.trim().toLowerCase();

/** URL slug for a tag page: "Node.js" -> "node-js", "AI Engineering" -> "ai-engineering". */
export const blogTagSlug = (tag: string) =>
  blogTagKey(tag)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const hasTagPage = (tag: string) => Object.hasOwn(tagPages, tag.trim());

export const tagPagePath = (tag: string) => `/blog/tags/${blogTagSlug(tag)}/`;

/** Tags with their own page link there; the rest open the filtered blog list. */
export function blogTagHref(tag: string) {
  return hasTagPage(tag) ? tagPagePath(tag) : `/blog/?${new URLSearchParams({ tag: blogTagKey(tag) })}`;
}
