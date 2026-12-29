import type { Metadata } from "next";

import {
  ArrowRightIcon,
  RssIcon,
} from "@/components/Icons";
import styles from "@/app/about/page.module.css";
import { createPageMetadata } from "@/lib/metadata";
import { siteConfig, withBasePath } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "关于",
  description: "关于 goldenfish 和这个个人博客。",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <div className="container">
      <div className="page-narrow">
        <header className={styles.hero}>
          <span className={styles.rule} aria-hidden="true" />
          <h1 className={styles.title}>
            <span className={styles.greeting}>你好，我是</span>{" "}
            <span className={styles.name}>goldenfish</span>。
          </h1>
          <p className={styles.lead}>{siteConfig.author.bio}</p>
        </header>

        <div className={styles.content}>
          <aside className={styles.badge} aria-hidden="true">
            <span>g</span>
          </aside>

          <div className={styles.body}>
            <section className={styles.section}>
              <h2>这里是什么地方</h2>
              <p>
                这里是我的一块自留地。我会把读过的书、走过的路、突然冒出来的想法，以及还没想明白的问题放在这里。
              </p>
              <p>
                写下来，不一定是为了给出答案。更多时候，只是想让脑子里那些模糊的东西，有一个可以被看见的形状。
              </p>
            </section>

            <section className={styles.section}>
              <h2>关于本站</h2>
              <p>
                本站使用 Next.js、MDX
                和纯静态导出搭建，文章保存在仓库里的 Markdown
                文件中，并部署在 GitHub Pages 上。
              </p>
              <p>
                这里没有追踪脚本，也没有推送通知。你可以通过 RSS
                订阅更新，或者偶尔路过看看。
              </p>
            </section>

            <section className={styles.section}>
              <h2>找到我</h2>
              <div className={styles.links}>
                <a
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                  <ArrowRightIcon />
                </a>
                <a href={withBasePath("/rss.xml")}>
                  <RssIcon />
                  RSS 订阅
                </a>
              </div>
            </section>

            <p className={styles.signature}>—— goldenfish</p>
          </div>
        </div>
      </div>
    </div>
  );
}
