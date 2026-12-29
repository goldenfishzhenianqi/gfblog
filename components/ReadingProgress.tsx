"use client";

import { useEffect, useRef } from "react";

import styles from "@/components/ReadingProgress.module.css";

type ReadingProgressProps = {
  targetId: string;
};

export function ReadingProgress({ targetId }: ReadingProgressProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      const target = document.getElementById(targetId);
      if (!target) {
        return;
      }

      const contentTop = target.getBoundingClientRect().top + window.scrollY;
      const contentBottom = contentTop + target.offsetHeight;
      const start = contentTop;
      const end = contentBottom - window.innerHeight;
      const progress =
        end <= start
          ? window.scrollY >= start
            ? 1
            : 0
          : (window.scrollY - start) / (end - start);
      const clamped = Math.min(1, Math.max(0, progress));

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${clamped})`;
      }
      barRef.current?.setAttribute(
        "aria-valuenow",
        String(Math.round(clamped * 100)),
      );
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

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [targetId]);

  return (
    <div
      ref={barRef}
      className={styles.track}
      role="progressbar"
      aria-label="阅读进度"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <div ref={fillRef} className={styles.fill} />
    </div>
  );
}
