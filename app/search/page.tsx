import type { Metadata } from "next";

import { PageHeader } from "@/components/PageHeader";
import { SearchClient } from "@/components/SearchClient";
import { createPageMetadata } from "@/lib/metadata";
import { getAllTags, getSearchDocuments } from "@/lib/posts";

export const metadata: Metadata = createPageMetadata({
  title: "搜索",
  description: "搜索 goldenfish 的博客文章。",
  path: "/search/",
});

export default function SearchPage() {
  const documents = getSearchDocuments();
  const suggestions = getAllTags().map((tag) => tag.name);

  return (
    <div className="container">
      <div className="page-narrow">
        <PageHeader
          title="搜索"
          description="输入关键词，搜索文章标题、标签和正文。"
        />
        <SearchClient documents={documents} suggestions={suggestions} />
      </div>
    </div>
  );
}
