import fs from "node:fs";
import path from "node:path";

import GithubSlugger from "github-slugger";
import matter from "gray-matter";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import type { SearchDocument } from "@/lib/search";

const postsDirectory = path.join(process.cwd(), "content", "posts");
const postExtensions = new Set([".md", ".mdx"]);

const markdownParser = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMdx);

const blockNodeTypes = new Set([
  "paragraph",
  "heading",
  "blockquote",
  "listItem",
  "tableCell",
  "break",
  "thematicBreak",
]);

export type TableOfContentsItem = {
  id: string;
  text: string;
  depth: 2 | 3;
};

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  draft: boolean;
  content: string;
  plainText: string;
  readingMinutes: number;
  toc: TableOfContentsItem[];
};

export type TagSummary = {
  name: string;
  count: number;
};

export type PostPreview = Pick<
  Post,
  "slug" | "title" | "description" | "date" | "tags" | "readingMinutes"
>;

type MarkdownData = {
  plainText: string;
  toc: TableOfContentsItem[];
};

function parseMarkdown(content: string): MarkdownData {
  const tree = markdownParser.parse(content);
  const slugger = new GithubSlugger();
  const toc: TableOfContentsItem[] = [];
  const chunks: string[] = [];

  visit(tree, "heading", (node) => {
    if (node.depth !== 2 && node.depth !== 3) {
      return;
    }

    const text = toString(node).trim();
    if (!text) {
      return;
    }

    toc.push({
      id: slugger.slug(text),
      text,
      depth: node.depth,
    });
  });

  visit(tree, (node) => {
    if (
      node.type === "text" ||
      node.type === "inlineCode" ||
      node.type === "code"
    ) {
      if ("value" in node && typeof node.value === "string") {
        chunks.push(node.value);
      }
    } else if (node.type === "image") {
      chunks.push(node.alt ?? "");
    } else if (blockNodeTypes.has(node.type)) {
      chunks.push(" ");
    }
  });

  return {
    plainText: chunks.join(" ").replace(/\s+/gu, " ").trim(),
    toc,
  };
}

function readingMinutes(plainText: string): number {
  const cjkCharacters =
    plainText.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu) ?? [];
  const latinWords =
    plainText
      .replace(
        /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]/gu,
        " ",
      )
      .match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/gu) ?? [];

  return Math.max(
    1,
    Math.ceil(cjkCharacters.length / 400 + latinWords.length / 220),
  );
}

function summarize(plainText: string, limit = 120): string {
  const normalized = plainText.replace(/\s+/gu, " ").trim();
  if (normalized.length <= limit) {
    return normalized;
  }
  return `${normalized.slice(0, limit).trimEnd()}…`;
}

function requireText(
  data: Record<string, unknown>,
  key: string,
  fileName: string,
): string {
  const value = data[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(
      `Missing required frontmatter field "${key}" in content/posts/${fileName}.`,
    );
  }
  return value.trim();
}

function normalizeDate(value: unknown, fileName: string): string {
  let isoDate: string;

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    isoDate = value.toISOString().slice(0, 10);
  } else if (typeof value === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})/u.exec(value.trim());
    if (!match) {
      throw new Error(
        `Invalid "date" in content/posts/${fileName}. Use the YYYY-MM-DD format.`,
      );
    }
    isoDate = `${match[1]}-${match[2]}-${match[3]}`;
  } else {
    throw new Error(
      `Missing or invalid "date" in content/posts/${fileName}. Use the YYYY-MM-DD format.`,
    );
  }

  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(
      `Invalid calendar date "${isoDate}" in content/posts/${fileName}.`,
    );
  }

  return isoDate;
}

function normalizeTags(value: unknown, fileName: string): string[] {
  if (value === undefined || value === null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw new Error(
      `"tags" must be a list of strings in content/posts/${fileName}.`,
    );
  }

  const tags: string[] = [];
  for (const tag of value) {
    if (typeof tag !== "string") {
      throw new Error(
        `"tags" must be a list of strings in content/posts/${fileName}.`,
      );
    }
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      tags.push(trimmed);
    }
  }

  return tags;
}

function getContentFiles(): string[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(postsDirectory)
    .filter((entry) => {
      if (entry.startsWith(".")) {
        return false;
      }
      return postExtensions.has(path.extname(entry).toLowerCase());
    })
    .sort();
}

function readPost(fileName: string): Post {
  const filePath = path.join(postsDirectory, fileName);
  const source = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(source);
  const frontmatter = data as Record<string, unknown>;
  const slug = fileName.slice(0, -path.extname(fileName).length);

  const title = requireText(frontmatter, "title", fileName);
  const date = normalizeDate(frontmatter.date, fileName);
  const tags = normalizeTags(frontmatter.tags, fileName);
  const { plainText, toc } = parseMarkdown(content);
  const draftValue = frontmatter.draft;

  if (draftValue !== undefined && typeof draftValue !== "boolean") {
    throw new Error(
      `"draft" must be true or false in content/posts/${fileName}.`,
    );
  }

  const explicitDescription =
    typeof frontmatter.description === "string"
      ? frontmatter.description.trim()
      : "";

  return {
    slug,
    title,
    description: explicitDescription || summarize(plainText),
    date,
    tags,
    draft: draftValue === true,
    content,
    plainText,
    readingMinutes: readingMinutes(plainText),
    toc,
  };
}

/**
 * All published posts, newest first. Drafts never reach the UI, search index,
 * sitemap, or RSS feed.
 */
export function getAllPosts(): Post[] {
  return getContentFiles()
    .map(readPost)
    .filter((post) => !post.draft)
    .sort(
      (left, right) =>
        right.date.localeCompare(left.date) ||
        left.title.localeCompare(right.title, "zh-CN"),
    );
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function findPostFromParam(value: string): Post | undefined {
  let decoded = value;

  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Keep the raw segment if it is not valid percent-encoding.
  }

  return getPostBySlug(value) ?? getPostBySlug(decoded);
}

export function getPostPreviews(posts: Post[] = getAllPosts()): PostPreview[] {
  return posts.map(({ slug, title, description, date, tags, readingMinutes }) => ({
    slug,
    title,
    description,
    date,
    tags,
    readingMinutes,
  }));
}

export function getAllTags(): TagSummary[] {
  const counts = new Map<string, number>();

  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort(
      (left, right) =>
        right.count - left.count ||
        left.name.localeCompare(right.name, "zh-CN"),
    );
}

export function getPostsByTag(tag: string): Post[] {
  return getAllPosts().filter((post) => post.tags.includes(tag));
}

export function getSearchDocuments(): SearchDocument[] {
  return getAllPosts().map(
    ({ slug, title, description, date, tags, plainText, readingMinutes }) => ({
      slug,
      title,
      description,
      date,
      tags,
      plainText,
      readingMinutes,
    }),
  );
}

export function findTagFromParam(value: string): string | undefined {
  let decoded = value;

  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Keep the raw segment if it is not valid percent-encoding.
  }

  return getAllTags().find(
    (tag) => tag.name === value || tag.name === decoded,
  )?.name;
}
