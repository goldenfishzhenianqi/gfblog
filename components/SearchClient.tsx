"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useRef, useState } from "react";

import { SearchIcon } from "@/components/Icons";
import styles from "@/components/SearchClient.module.css";
import { formatDate, formatReadingTime } from "@/lib/format";
import {
  createSnippet,
  searchDocuments,
  splitByTerms,
  tokenizeSearchQuery,
  type SearchDocument,
} from "@/lib/search";
import { postHref, tagHref } from "@/lib/site";

type SearchClientProps = {
  documents: SearchDocument[];
  suggestions: string[];
};

type HighlightedTextProps = {
  text: string;
  terms: string[];
};

function HighlightedText({ text, terms }: HighlightedTextProps) {
  const parts = splitByTerms(text, terms);

  return (
    <>
      {parts.map((part, index) =>
        part.match ? (
          <mark key={index} className={styles.mark}>
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}

export function SearchClient({ documents, suggestions }: SearchClientProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const deferredQuery = useDeferredValue(query);
  const terms = useMemo(
    () => tokenizeSearchQuery(deferredQuery),
    [deferredQuery],
  );
  const results = useMemo(
    () => searchDocuments(documents, terms),
    [documents, terms],
  );
  const isSearching = terms.length > 0;

  function chooseSuggestion(tag: string) {
    setQuery(tag);
    inputRef.current?.focus();
  }

  function clearQuery() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <div className={styles.root}>
      <form
        role="search"
        className={styles.form}
        onSubmit={(event) => event.preventDefault()}
      >
        <label htmlFor="article-search" className="sr-only">
          搜索文章
        </label>
        <div className={styles.field}>
          <SearchIcon className={styles.searchIcon} />
          <input
            ref={inputRef}
            id="article-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索标题、标签或正文…"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
            aria-controls="search-results"
          />
          {query ? (
            <button
              type="button"
              className={styles.clear}
              onClick={clearQuery}
              aria-label="清空搜索"
            >
              <span aria-hidden="true">×</span>
            </button>
          ) : null}
        </div>
      </form>

      {!isSearching && suggestions.length > 0 ? (
        <div className={styles.suggestions}>
          <span className={styles.suggestionsLabel}>试试</span>
          {suggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              className={styles.chip}
              onClick={() => chooseSuggestion(tag)}
            >
              #{tag}
            </button>
          ))}
        </div>
      ) : null}

      <div className={styles.summary} aria-live="polite">
        {isSearching
          ? results.length > 0
            ? `找到 ${results.length} 篇与「${deferredQuery.trim()}」相关的文章`
            : `没有找到与「${deferredQuery.trim()}」相关的文章`
          : `共收录 ${documents.length} 篇文章，支持按标题、标签与正文检索。`}
      </div>

      <div id="search-results">
        {isSearching && results.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>换个词再试试。</p>
            <p className={styles.emptyText}>
              可以缩短关键词，或者点击上方标签，从另一个入口开始。
            </p>
          </div>
        ) : null}

        {isSearching && results.length > 0 ? (
          <ol className={styles.results}>
            {results.map((result) => (
              <li key={result.slug} className={styles.result}>
                <div className={styles.resultMeta}>
                  <time dateTime={result.date}>
                    {formatDate(result.date, "dotted")}
                  </time>
                  <span>{formatReadingTime(result.readingMinutes)}</span>
                </div>

                <div className={styles.resultBody}>
                  <h2 className={styles.resultTitle}>
                    <Link href={postHref(result.slug)}>
                      <HighlightedText text={result.title} terms={terms} />
                    </Link>
                  </h2>
                  <p className={styles.snippet}>
                    <HighlightedText
                      text={createSnippet(
                        result.plainText,
                        terms,
                        result.description,
                      )}
                      terms={terms}
                    />
                  </p>
                  {result.tags.length > 0 ? (
                    <ul className={styles.tags} aria-label="文章标签">
                      {result.tags.map((tag) => (
                        <li key={tag}>
                          <Link href={tagHref(tag)} className={styles.tag}>
                            <span aria-hidden="true">#</span>
                            {tag}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
