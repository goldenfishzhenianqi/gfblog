import Link from "next/link";
import type { ReactNode } from "react";

import { ArrowLeftIcon } from "@/components/Icons";
import styles from "@/components/PageHeader.module.css";

type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  back?: {
    href: string;
    label: string;
  };
  meta?: ReactNode;
};

export function PageHeader({ title, description, back, meta }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      {back ? (
        <Link href={back.href} className={styles.back}>
          <ArrowLeftIcon className={styles.backIcon} />
          {back.label}
        </Link>
      ) : null}
      <span className={styles.rule} aria-hidden="true" />
      <h1 className={styles.title}>{title}</h1>
      {description ? <p className={styles.description}>{description}</p> : null}
      {meta ? <div className={styles.meta}>{meta}</div> : null}
    </header>
  );
}
