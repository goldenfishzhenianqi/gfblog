import Link from "next/link";

import { FishMark } from "@/components/FishMark";
import styles from "@/components/SiteFooter.module.css";
import { siteConfig, withBasePath } from "@/lib/site";

const footerLinks = siteConfig.nav;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={`${styles.top} container`}>
        <div className={styles.brandColumn}>
          <Link href="/" className={styles.brand} aria-label="goldenfish 首页">
            <FishMark className={styles.fish} />
            <span>goldenfish</span>
          </Link>
          <p className={styles.tagline}>{siteConfig.tagline}</p>
        </div>

        <nav className={styles.links} aria-label="页脚导航">
          {footerLinks.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noreferrer noopener"
          >
            GitHub
          </a>
          <a href={withBasePath("/rss.xml")}>RSS</a>
        </nav>
      </div>

      <div className={`${styles.bottom} container`}>
        <p>
          © {year} {siteConfig.author.name}
        </p>
        <p>用 Next.js 与 MDX 搭建 · 托管于 GitHub Pages</p>
      </div>
    </footer>
  );
}
