export type SearchDocument = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  plainText: string;
  readingMinutes: number;
};

export type SearchResult = SearchDocument & {
  score: number;
};

export type TextPart = {
  text: string;
  match: boolean;
};

export function tokenizeSearchQuery(query: string): string[] {
  const seen = new Set<string>();
  const terms: string[] = [];

  for (const part of query.normalize("NFKC").toLowerCase().split(/\s+/u)) {
    const term = part.trim();
    if (term && !seen.has(term)) {
      seen.add(term);
      terms.push(term);
    }
  }

  return terms;
}

function normalize(value: string): string {
  return value.normalize("NFKC").toLowerCase();
}

function countMatches(haystack: string, needle: string): number {
  if (!needle) {
    return 0;
  }

  let count = 0;
  let cursor = 0;

  while (count < 10) {
    const index = haystack.indexOf(needle, cursor);
    if (index === -1) {
      break;
    }
    count += 1;
    cursor = index + needle.length;
  }

  return count;
}

/**
 * Tiny client-side ranking model designed for a personal blog:
 * all query terms must match, title and tag matches weigh more than body hits.
 */
export function searchDocuments(
  documents: SearchDocument[],
  terms: string[],
): SearchResult[] {
  if (terms.length === 0) {
    return [];
  }

  const results: SearchResult[] = [];

  for (const document of documents) {
    const title = normalize(document.title);
    const description = normalize(document.description);
    const tags = document.tags.map(normalize);
    const body = normalize(document.plainText);

    let score = 0;
    let matchesAllTerms = true;

    for (const term of terms) {
      const inTitle = title.includes(term);
      const inTags = tags.some((tag) => tag.includes(term));
      const inDescription = description.includes(term);
      const bodyMatches = countMatches(body, term);

      if (!inTitle && !inTags && !inDescription && bodyMatches === 0) {
        matchesAllTerms = false;
        break;
      }

      if (inTitle) score += 18;
      if (inTags) score += 10;
      if (inDescription) score += 6;
      if (bodyMatches > 0) score += 2 + Math.min(bodyMatches, 5);
    }

    if (matchesAllTerms) {
      results.push({ ...document, score });
    }
  }

  return results.sort(
    (left, right) =>
      right.score - left.score || right.date.localeCompare(left.date),
  );
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function splitByTerms(text: string, terms: string[]): TextPart[] {
  if (!text || terms.length === 0) {
    return [{ text, match: false }];
  }

  const pattern = new RegExp(
    `(${[...terms]
      .sort((left, right) => right.length - left.length)
      .map(escapeRegExp)
      .join("|")})`,
    "gi",
  );
  const lowerTerms = new Set(terms.map((term) => term.toLowerCase()));

  return text
    .split(pattern)
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      match: lowerTerms.has(part.toLowerCase()),
    }));
}

/**
 * Return a short text window around the first matching term. Falls back to
 * `fallback` when the body does not contain any query term.
 */
export function createSnippet(
  text: string,
  terms: string[],
  fallback: string,
  radius = 64,
): string {
  const source = text.trim();
  if (!source) {
    return fallback;
  }

  if (terms.length === 0) {
    return source.slice(0, radius * 2).trim();
  }

  const lowerSource = source.toLowerCase();
  let firstIndex = -1;

  for (const term of terms) {
    const index = lowerSource.indexOf(term.toLowerCase());
    if (index !== -1 && (firstIndex === -1 || index < firstIndex)) {
      firstIndex = index;
    }
  }

  if (firstIndex === -1) {
    return source.slice(0, radius * 2).trim();
  }

  const start = Math.max(0, firstIndex - radius);
  const end = Math.min(source.length, firstIndex + radius * 2);
  const slice = source.slice(start, end).trim();

  return `${start > 0 ? "…" : ""}${slice}${end < source.length ? "…" : ""}`;
}
