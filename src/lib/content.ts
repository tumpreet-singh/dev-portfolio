/** Content-collection query helpers (used by /blog, rss, the terminal, and
 *  /work case studies). Drafts are hidden in production, shown in dev. */
import { getCollection, type CollectionEntry } from 'astro:content';

const showDrafts = import.meta.env.DEV;

export async function getPublishedPosts(): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollection('blog', ({ data }) => showDrafts || !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Lightweight post summaries for the terminal's `blog` command. */
export async function getPostSummaries() {
  const posts = await getPublishedPosts();
  return posts.slice(0, 8).map((p) => ({
    slug: p.id,
    title: p.data.title,
    date: p.data.date.toISOString().slice(0, 10),
  }));
}

export async function getProjectEntry(slug: string): Promise<CollectionEntry<'projects'> | undefined> {
  const projects = await getCollection('projects', ({ data }) => showDrafts || !data.draft);
  return projects.find((p) => (p.data.system ?? p.id) === slug);
}

/** ~200 wpm reading time from raw MDX body. */
export function readingTime(body: string | undefined): string {
  const words = (body ?? '').split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}
