import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/PageHeader";
import { PostList } from "@/components/PostList";
import styles from "@/app/tags/tags.module.css";
import { createPageMetadata } from "@/lib/metadata";
import {
  findTagFromParam,
  getAllTags,
  getPostPreviews,
  getPostsByTag,
} from "@/lib/posts";
import { tagHref } from "@/lib/site";

type TagPageProps = {
  params: Promise<{ tag: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  const params = getAllTags().map((tag) => ({ tag: tag.name }));

  if (process.env.NODE_ENV === "production") {
    return params;
  }

  // Dev-only workaround for https://github.com/vercel/next.js/issues/92192:
  // with `output: "export"`, the dev server compares the browser's
  // percent-encoded pathname against the raw values returned here, so
  // non-ASCII tag names (e.g. Chinese) fail with "missing param".
  // Also returning the encoded duplicates lets dev navigation match.
  // They must not be returned at build time, or the export would
  // double-encode the generated file paths.
  return [
    ...params,
    ...params.map(({ tag }) => ({ tag: encodeURIComponent(tag) })),
  ];
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { tag: tagParam } = await params;
  const tag = findTagFromParam(tagParam);

  if (!tag) {
    return { title: "标签未找到" };
  }

  return createPageMetadata({
    title: `标签：${tag}`,
    description: `所有标记为「${tag}」的文章。`,
    path: tagHref(tag),
  });
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag: tagParam } = await params;
  const tag = findTagFromParam(tagParam);

  if (!tag) {
    notFound();
  }

  const posts = getPostsByTag(tag);

  return (
    <div className="container">
      <div className="page-narrow">
        <PageHeader
          back={{ href: "/tags/", label: "全部标签" }}
          title={
            <>
              <span className={styles.titleHash} aria-hidden="true">
                #
              </span>
              {tag}
            </>
          }
          meta={`共 ${posts.length} 篇文章`}
        />

        <PostList posts={getPostPreviews(posts)} headingLevel={2} />
      </div>
    </div>
  );
}
