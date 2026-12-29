import { Feed } from "feed";

import { getAllPosts } from "@/lib/posts";
import { absoluteUrl, postHref, siteConfig, siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const posts = getAllPosts();
  const now = new Date();
  const updated = posts[0]
    ? new Date(`${posts[0].date}T00:00:00.000Z`)
    : now;

  const feed = new Feed({
    title: siteConfig.name,
    description: siteConfig.description,
    id: absoluteUrl("/"),
    link: absoluteUrl("/"),
    language: siteConfig.locale,
    image: absoluteUrl("/icon.svg"),
    favicon: absoluteUrl("/icon.svg"),
    copyright: `Copyright ${now.getUTCFullYear()} ${siteConfig.author.name}`,
    updated,
    feedLinks: {
      rss: absoluteUrl("/rss.xml"),
    },
    author: {
      name: siteConfig.author.name,
      link: siteUrl,
    },
  });

  for (const post of posts) {
    const url = absoluteUrl(postHref(post.slug));

    feed.addItem({
      title: post.title,
      id: url,
      link: url,
      description: post.description,
      content: post.description,
      date: new Date(`${post.date}T00:00:00.000Z`),
      author: [
        {
          name: siteConfig.author.name,
          link: siteUrl,
        },
      ],
      category: post.tags.map((name) => ({ name })),
    });
  }

  return new Response(feed.rss2(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
