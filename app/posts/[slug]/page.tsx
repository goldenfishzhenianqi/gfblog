import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FishMark } from "@/components/FishMark";
import { MdxContent } from "@/components/MdxContent";
import { ReadingProgress } from "@/components/ReadingProgress";
import { TableOfContents } from "@/components/TableOfContents";
import styles from "@/app/posts/[slug]/page.module.css";
import { formatDate, formatReadingTime, getDateParts } from "@/lib/format";
import { findPostFromParam, getAllPosts } from "@/lib/posts";
import { absoluteUrl, postHref, siteConfig, tagHref } from "@/lib/site";

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  const params = getAllPosts().map((post) => ({ slug: post.slug }));

  if (process.env.NODE_ENV === "production") {
    return params;
  }

  // Dev-only workaround for https://github.com/vercel/next.js/issues/92192:
  // with `output: "export"`, the dev server compares the browser's
  // percent-encoded pathname against the raw values returned here, so
  // non-ASCII slugs (e.g. Chinese filenames) fail with "missing param".
  // Also returning the encoded duplicates lets dev navigation match.
  // They must not be returned at build time, or the export would
  // double-encode the generated file paths.
  return [
    ...params,
    ...params.map(({ slug }) => ({ slug: encodeURIComponent(slug) })),
  ];
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = findPostFromParam(slug);

  if (!post) {
    return { title: "文章未找到" };
  }

  const url = absoluteUrl(postHref(post.slug));
  const socialTitle = `${post.title} · ${siteConfig.name}`;

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "article",
      title: socialTitle,
      description: post.description,
      url,
      siteName: siteConfig.name,
      locale: "zh_CN",
      publishedTime: `${post.date}T00:00:00.000Z`,
      authors: [siteConfig.author.name],
      tags: post.tags,
    },
    twitter: {
      card: "summary",
      title: socialTitle,
      description: post.description,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = findPostFromParam(slug);

  if (!post) {
    notFound();
  }

  const dateParts = getDateParts(post.date);
  const hasToc = post.toc.length > 0;

  return (
    <div className={styles.page}>
      <ReadingProgress key={post.slug} targetId="article-content" />

      <div className={`${styles.layout} ${hasToc ? "" : styles.noToc}`}>
        <aside className={styles.rail} aria-label="文章信息">
          <div className={styles.railSticky}>
            <p className={styles.railLabel}>发布于</p>
            <time dateTime={post.date} className={styles.railDate}>
              <span className={styles.railYear}>{dateParts.year}</span>
              <span className={styles.railDay}>
                {dateParts.month}.{dateParts.day}
              </span>
            </time>
            <div className={styles.railRule} aria-hidden="true" />
            <p className={styles.railRead}>
              {formatReadingTime(post.readingMinutes)}
            </p>
            {post.tags.length > 0 ? (
              <ul className={styles.railTags} aria-label="文章标签">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Link href={tagHref(tag)} className={styles.railTag}>
                      <span aria-hidden="true">#</span>
                      {tag}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </aside>

        <article className={styles.article}>
          <header className={styles.header}>
            <h1 className={styles.title}>{post.title}</h1>
            <p className={styles.description}>{post.description}</p>

            <div className={styles.mobileMeta}>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{formatReadingTime(post.readingMinutes)}</span>
              {post.tags.length > 0 ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className={styles.mobileTags}>
                    {post.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={tagHref(tag)}
                        className={styles.mobileTag}
                      >
                        <span aria-hidden="true">#</span>
                        {tag}
                      </Link>
                    ))}
                  </span>
                </>
              ) : null}
            </div>
          </header>

          {hasToc ? (
            <div className={styles.mobileToc}>
              <TableOfContents items={post.toc} variant="mobile" />
            </div>
          ) : null}

          <div id="article-content" className={`${styles.articleBody} prose`}>
            <MdxContent source={post.content} />
          </div>

          <footer className={styles.articleFooter}>
            <div className={styles.endMark} aria-hidden="true">
              <span />
              <FishMark className={styles.endFish} />
              <span />
            </div>
            <Link href="/" className={styles.homeLink}>
              回到首页
            </Link>
          </footer>
        </article>

        {hasToc ? (
          <aside className={styles.tocRail}>
            <div className={styles.tocSticky}>
              <TableOfContents items={post.toc} variant="desktop" />
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
