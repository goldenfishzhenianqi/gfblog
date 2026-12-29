import type { Metadata } from "next";
import Link from "next/link";

import { FishMark } from "@/components/FishMark";
import { ArrowRightIcon } from "@/components/Icons";
import styles from "@/app/not-found.module.css";

export const metadata: Metadata = {
  title: "页面未找到",
};

export default function NotFound() {
  return (
    <div className={`${styles.page} container`}>
      <div className={styles.inner}>
        <FishMark className={styles.fish} />
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1 className={styles.title}>这条鱼游走了。</h1>
        <p className={styles.description}>
          你找的页面不在这里。可能是链接变了，也可能它从未存在过。
        </p>
        <Link href="/" className={styles.link}>
          回到首页
          <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}
