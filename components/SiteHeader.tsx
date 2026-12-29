"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { FishMark } from "@/components/FishMark";
import {
  CloseIcon,
  MenuIcon,
} from "@/components/Icons";
import { ThemeToggle } from "@/components/ThemeToggle";
import styles from "@/components/SiteHeader.module.css";
import { basePath, siteConfig } from "@/lib/site";

function normalizePathname(pathname: string): string {
  let path = pathname;

  if (basePath && (path === basePath || path.startsWith(`${basePath}/`))) {
    path = path.slice(basePath.length) || "/";
  }

  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  return path || "/";
}

function matchesSection(path: string, href: string): boolean {
  if (href === "/") {
    return path === "/";
  }
  const section = href.replace(/\/+$/, "");
  return path === section || path.startsWith(`${section}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const currentPath = normalizePathname(pathname);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 801px)");
    const onBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };

    media.addEventListener("change", onBreakpointChange);
    return () => media.removeEventListener("change", onBreakpointChange);
  }, []);

  return (
    <header className={styles.header}>
      <div className={`${styles.inner} container`}>
        <Link href="/" className={styles.brand} aria-label="goldenfish 首页">
          <FishMark className={styles.fish} />
          <span className={styles.brandName}>goldenfish</span>
          <span className={styles.brandDot} aria-hidden="true">
            .
          </span>
        </Link>

        <nav className={styles.nav} aria-label="主导航">
          {siteConfig.nav.map((item) => {
            const active = matchesSection(currentPath, item.href);
            const exact =
              currentPath ===
              (item.href === "/" ? "/" : item.href.replace(/\/+$/, ""));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.link} ${active ? styles.active : ""}`}
                aria-current={exact ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.actions}>
          <div className={styles.mobileMenu} ref={menuRef}>
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              type="button"
              className={styles.menuButton}
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              {menuOpen ? (
                <CloseIcon className={styles.menuIcon} />
              ) : (
                <MenuIcon className={styles.menuIcon} />
              )}
            </button>

            <nav
              id="mobile-navigation"
              className={styles.panel}
              aria-label="移动端导航"
              hidden={!menuOpen}
            >
              {siteConfig.nav.map((item) => {
                const active = matchesSection(currentPath, item.href);
                const exact =
                  currentPath ===
                  (item.href === "/" ? "/" : item.href.replace(/\/+$/, ""));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.panelLink} ${active ? styles.panelActive : ""}`}
                    onClick={() => setMenuOpen(false)}
                    aria-current={exact ? "page" : undefined}
                  >
                    {item.label}
                    <span className={styles.panelDot} aria-hidden="true" />
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
