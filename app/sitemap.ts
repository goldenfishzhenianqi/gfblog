import type { MetadataRoute } from "next";

import { getAllPosts, getAllTags } from "@/lib/posts";
import { absoluteUrl, postHref, tagHref } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const tags = getAllTags();
  const latestDate = posts[0]
    ? new Date(`${posts[0].date}T00:00:00.000Z`)
    : new Date();

  const entries: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/tags/"),
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: absoluteUrl("/about/"),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: absoluteUrl("/search/"),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  for (const tag of tags) {
    entries.push({
      url: absoluteUrl(tagHref(tag.name)),
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 0.4,
    });
  }

  for (const post of posts) {
    entries.push({
      url: absoluteUrl(postHref(post.slug)),
      lastModified: new Date(`${post.date}T00:00:00.000Z`),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}
