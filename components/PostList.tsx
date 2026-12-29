import Link from "next/link";

import styles from "@/components/PostList.module.css";
import { formatDate, formatReadingTime } from "@/lib/format";
import type { PostPreview } from "@/lib/posts";
import { postHref, tagHref } from "@/lib/site";

type PostListProps = {
  posts: PostPreview[];
  headingLevel?: 2 | 3;
};

export function PostList({ posts, headingLevel = 3 }: PostListProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <div className={styles.list}>
      {posts.map((post) => (
        <article className={styles.item} key={post.slug}>
          <div className={styles.meta}>
            <time dateTime={post.date}>{formatDate(post.date, "dotted")}</time>
            <span>{formatReadingTime(post.readingMinutes)}</span>
          </div>

          <div className={styles.content}>
            <Heading className={styles.title}>
              <Link href={postHref(post.slug)} className={styles.titleLink}>
                {post.title}
              </Link>
            </Heading>
            <p className={styles.description}>{post.description}</p>

            {post.tags.length > 0 ? (
              <ul className={styles.tags} aria-label="文章标签">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Link href={tagHref(tag)} className={styles.tag}>
                      <span aria-hidden="true">#</span>
                      {tag}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
