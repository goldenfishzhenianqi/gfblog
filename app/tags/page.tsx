import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/Icons";
import { PageHeader } from "@/components/PageHeader";
import styles from "@/app/tags/tags.module.css";
import { createPageMetadata } from "@/lib/metadata";
import { getAllTags } from "@/lib/posts";
import { tagHref } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "标签",
  description: "按话题浏览 goldenfish 的全部文章。",
  path: "/tags/",
});

export default function TagsPage() {
  const tags = getAllTags();

  return (
    <div className="container">
      <div className="page-narrow">
        <PageHeader
          title="标签"
          description="从不同的话题，找到你感兴趣的文字。"
          meta={tags.length > 0 ? `共 ${tags.length} 个标签` : undefined}
        />

        {tags.length > 0 ? (
          <ul className={styles.grid}>
            {tags.map((tag) => (
              <li key={tag.name} className={styles.item}>
                <Link href={tagHref(tag.name)} className={styles.link}>
                  <span className={styles.hash} aria-hidden="true">
                    #
                  </span>
                  <span className={styles.name}>{tag.name}</span>
                  <span className={styles.count}>{tag.count} 篇</span>
                  <ArrowRightIcon className={styles.arrow} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>还没有标签，等第一篇文章写下后再来看看。</p>
        )}
      </div>
    </div>
  );
}
