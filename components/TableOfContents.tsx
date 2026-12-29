"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import styles from "@/components/TableOfContents.module.css";
import type { TableOfContentsItem } from "@/lib/posts";

type TableOfContentsProps = {
  items: TableOfContentsItem[];
  variant: "desktop" | "mobile";
};

const ACTIVE_OFFSET = 150;

export function TableOfContents({ items, variant }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState("");
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      let current = "";

      for (const item of items) {
        const element = document.getElementById(item.id);
        if (!element) {
          continue;
        }
        if (element.getBoundingClientRect().top <= ACTIVE_OFFSET) {
          current = item.id;
        } else {
          break;
        }
      }

      setActiveId(current);
    };

    const scheduleUpdate = () => {
      if (frame) {
        return;
      }
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [items]);

  function handleNavigate(id: string) {
    setActiveId(id);
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  }

  const list = (
    <ol className={styles.list}>
      {items.map((item) => (
        <li
          key={item.id}
          className={`${styles.item} ${
            item.depth === 3 ? styles.depthThree : ""
          } ${activeId === item.id ? styles.active : ""}`}
        >
          <Link
            href={`#${item.id}`}
            className={styles.link}
            onClick={() => handleNavigate(item.id)}
            aria-current={activeId === item.id ? "location" : undefined}
          >
            {item.text}
          </Link>
        </li>
      ))}
    </ol>
  );

  if (variant === "mobile") {
    return (
      <details ref={detailsRef} className={styles.mobile}>
        <summary className={styles.summary}>
          <span>目录</span>
          <span className={styles.chevron} aria-hidden="true" />
        </summary>
        <nav aria-label="文章目录" className={styles.mobileNav}>
          {list}
        </nav>
      </details>
    );
  }

  return (
    <nav aria-label="文章目录" className={styles.desktop}>
      <p className={styles.label}>目录</p>
      {list}
    </nav>
  );
}
