import { getCollection, type CollectionEntry } from 'astro:content';

export type Lang = 'it' | 'en';
export type Post = CollectionEntry<'blog'>;

export const LOCALES: Lang[] = ['it', 'en'];

/** Language of a post, derived from its folder: `it/<slug>` or `en/<slug>`. */
export function postLang(post: Post): Lang {
  return post.id.startsWith('en/') ? 'en' : 'it';
}

/** Locale-agnostic slug of a post (everything after `<lang>/`). */
export function postSlug(post: Post): string {
  const [, ...rest] = post.id.split('/');
  return rest.join('/');
}

/**
 * Localized path for a locale-agnostic path.
 * Italian (default locale) is unprefixed: `localizedPath('it', '/blog/x/')` -> `/blog/x/`
 * English is prefixed: `localizedPath('en', '/blog/x/')` -> `/en/blog/x/`
 */
export function localizedPath(lang: Lang, path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'it') return clean;
  return clean === '/' ? '/en/' : `/en${clean}`;
}

export function postPath(lang: Lang, slug: string): string {
  return localizedPath(lang, `/blog/${slug}/`);
}

/** Published posts for a language, newest first. Drafts only appear in dev. */
export async function getPosts(lang: Lang): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data, id }) => {
    const isDraft = data.draft && !import.meta.env.DEV;
    const entryLang: Lang = id.startsWith('en/') ? 'en' : 'it';
    return !isDraft && entryLang === lang;
  });
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** All posts in the other language, keyed by slug (for alternate links). */
export async function getPostIndex(lang: Lang): Promise<Map<string, Post>> {
  const posts = await getPosts(lang);
  return new Map(posts.map((p) => [postSlug(p), p]));
}

/** Posts published (or updated) within this many days get a "New"/"Updated" badge. */
export const FRESH_DAYS = 14;

export function formatDate(lang: Lang, date: Date): string {
  return new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', {
    dateStyle: 'medium',
  }).format(date);
}

/** Unique, sorted tags across the published posts of a language. */
export function collectTags(posts: Post[]): string[] {
  return [...new Set(posts.flatMap((p) => p.data.tags))].sort();
}
