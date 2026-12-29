"use client";

import { useEffect, useLayoutEffect } from "react";

import { MoonIcon, SunIcon } from "@/components/Icons";
import styles from "@/components/ThemeToggle.module.css";

type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function ThemeToggle() {
  // Re-apply after React's development-only remount clears the <html> attribute.
  useLayoutEffect(() => {
    applyTheme(readStoredTheme() ?? getSystemTheme());
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const onSystemChange = (event: MediaQueryListEvent) => {
      if (!readStoredTheme()) {
        applyTheme(event.matches ? "dark" : "light");
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        applyTheme(readStoredTheme() ?? getSystemTheme());
      }
    };

    media.addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);

    return () => {
      media.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function toggleTheme() {
    const next: Theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";

    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Theme still applies for this page view if storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      className={styles.button}
      onClick={toggleTheme}
      aria-label="切换深浅色主题"
      title="切换深浅色主题"
    >
      <MoonIcon className={`${styles.icon} ${styles.moon}`} />
      <SunIcon className={`${styles.icon} ${styles.sun}`} />
    </button>
  );
}
