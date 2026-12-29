const fallbackSiteUrl = "http://localhost:3000";

function normalizeSiteUrl(value: string): string {
  return value.trim().replace(/\/+$/, "") || fallbackSiteUrl;
}

function normalizeBasePath(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) {
    return "";
  }
  if (!trimmed.startsWith("/")) {
    throw new Error(
      `NEXT_PUBLIC_BASE_PATH must start with "/" (received "${value}").`,
    );
  }
  return trimmed;
}

export const siteUrl = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL ?? fallbackSiteUrl,
);

export const basePath = normalizeBasePath(
  process.env.NEXT_PUBLIC_BASE_PATH ?? "",
);

export const siteConfig = {
  name: "goldenfish",
  tagline: "把日常，写成值得记住的事。",
  description:
    "goldenfish 的个人博客，记录阅读、思考与生活里值得留下的片段。",
  author: {
    name: "goldenfish",
    bio: "在文字里，慢慢想清楚一些事。",
  },
  startedYear: 2026,
  locale: "zh-CN",
  nav: [
    { href: "/", label: "首页" },
    { href: "/tags/", label: "标签" },
    { href: "/search/", label: "搜索" },
    { href: "/about/", label: "关于" },
  ],
  github: "https://github.com/goldenfishzhenianqi",
} as const;

/**
 * Prefix a root-relative path with the configured deployment base path.
 * Next.js does this automatically for <Link>, but not for raw links or
 * assets such as the RSS file and Markdown images.
 */
export function withBasePath(path: string): string {
  if (!path.startsWith("/") || !basePath) {
    return path;
  }
  return `${basePath}${path}`;
}

/**
 * Build an absolute URL. `siteUrl` already includes the deployment base path
 * when the site lives in a GitHub Pages project path.
 */
export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${normalized}`;
}

export function postHref(slug: string): string {
  return `/posts/${encodeURIComponent(slug)}/`;
}

export function tagHref(tag: string): string {
  return `/tags/${encodeURIComponent(tag)}/`;
}
