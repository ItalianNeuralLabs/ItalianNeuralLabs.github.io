import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, postPath, postSlug } from '../../lib/blog';
import { ui } from '../../lib/i18n';

export async function GET(context: APIContext) {
  const lang = 'en' as const;
  const t = ui(lang);
  const posts = await getPosts(lang);
  return rss({
    title: t.siteTitle,
    description: t.tagline,
    site: context.site ?? 'https://italianneuralabs.github.io',
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: postPath(lang, postSlug(post)),
      categories: post.data.tags,
    })),
    customData: '<language>en</language>',
  });
}
