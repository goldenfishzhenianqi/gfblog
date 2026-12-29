/* eslint-disable @next/next/no-img-element -- MDX images are content-authored and served as-is. */
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import type { ComponentPropsWithoutRef } from "react";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import { withBasePath } from "@/lib/site";

type MdxContentProps = {
  source: string;
};

const components = {
  a({ href, children, ...props }: ComponentPropsWithoutRef<"a">) {
    if (href?.startsWith("/") && !href.startsWith("//")) {
      return (
        <Link href={href} {...props}>
          {children}
        </Link>
      );
    }

    const external = href?.startsWith("http");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        {...props}
      >
        {children}
      </a>
    );
  },
  img({
    src,
    alt,
    ...props
  }: ComponentPropsWithoutRef<"img">) {
    const resolvedSrc =
      typeof src === "string" && src.startsWith("/") && !src.startsWith("//")
        ? withBasePath(src)
        : src;

    return (
      <img
        {...props}
        src={resolvedSrc}
        alt={alt ?? ""}
        loading="lazy"
        decoding="async"
      />
    );
  },
};

export function MdxContent({ source }: MdxContentProps) {
  return (
    <MDXRemote
      source={source}
      components={components}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          rehypePlugins: [rehypeSlug],
        },
      }}
    />
  );
}
