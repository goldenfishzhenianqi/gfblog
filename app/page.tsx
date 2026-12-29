import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRightIcon, RssIcon } from "@/components/Icons";
import { PostList } from "@/components/PostList";
import styles from "@/app/page.module.css";
import { formatDate } from "@/lib/format";
import { getAllPosts, getAllTags, getPostPreviews } from "@/lib/posts";
import { absoluteUrl, siteConfig, withBasePath } from "@/lib/site";

export const metadata: Metadata = {
  alternates: {
    canonical: absoluteUrl("/"),
  },
};

export default function HomePage() {
  const posts = getAllPosts();
  const tags = getAllTags();
  const previews = getPostPreviews(posts);
  const latestDate = posts[0]?.date;

  return (
    <>
      <section className={`${styles.hero} container`} aria-labelledby="hero-title">
        <div className={styles.heroMain}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            <span>个人博客</span>
            <span className={styles.eyebrowDot} aria-hidden="true">
              ·
            </span>
            <span>自 {siteConfig.startedYear}</span>
          </p>

          <h1 id="hero-title" className={styles.title}>
            把日常，
            <br />
            写成<span className={styles.accent}>值得记住</span>的事。
          </h1>

          <p className={styles.lead}>{siteConfig.description}</p>

          <div className={styles.heroMeta}>
            <span className={styles.status}>
              <span className={styles.statusDot} aria-hidden="true" />
              {latestDate ? (
                <>
                  最近更新于{" "}
                  <time dateTime={latestDate}>{formatDate(latestDate)}</time>
                </>
              ) : (
                "等待第一篇文章"
              )}
            </span>
            <span className={styles.metaDivider} aria-hidden="true">
              ·
            </span>
            <span>{posts.length} 篇文章</span>
            <span className={styles.metaDivider} aria-hidden="true">
              ·
            </span>
            <span>{tags.length} 个标签</span>
          </div>
        </div>

        <div className={styles.seal} aria-hidden="true">
          <span>金</span>
          <span>鱼</span>
        </div>
      </section>

      <section
        className={`${styles.journal} container`}
        aria-labelledby="latest-posts"
      >
        <div className={styles.sectionHead}>
          <h2 id="latest-posts" className={styles.sectionTitle}>
            最近写下的
          </h2>
          <Link href="/tags/" className={styles.sectionLink}>
            按标签浏览
            <ArrowRightIcon className={styles.sectionLinkIcon} />
          </Link>
        </div>

        {previews.length > 0 ? (
          <PostList posts={previews} />
        ) : (
          <p className={styles.empty}>第一篇文章还在路上。</p>
        )}
      </section>

      <section
        className={`${styles.rssSection} container`}
        aria-labelledby="rss-title"
      >
        <div className={styles.rssInner}>
          <div>
            <p className={styles.rssEyebrow}>
              <RssIcon className={styles.rssIcon} />
              RSS
            </p>
            <h2 id="rss-title" className={styles.rssTitle}>
              用 RSS，安静地接收更新。
            </h2>
            <p className={styles.rssText}>
              没有推送，也没有算法。把 goldenfish
              放进你常用的阅读器，有空的时候再来看看。
            </p>
          </div>
          <a href={withBasePath("/rss.xml")} className={styles.rssLink}>
            订阅 RSS
            <ArrowRightIcon className={styles.rssLinkIcon} />
          </a>
        </div>
      </section>
    </>
  );
}
