import type { Article, ArticleCategory } from "../../types";

export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, string> = {
  blog: "Blog",
  writeup: "Writeups",
  project: "Projects",
  devlog: "Dev logs",
  tutorial: "Tutorials",
  misc: "Misc",
};

export type ArticleFilter = ArticleCategory | "all" | "featured";

/** Matches the search text against title, description and tags. Every word has to appear. */
export function filterArticles(articles: Article[], filter: ArticleFilter, search: string): Article[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return articles.filter((article) => {
    if (filter === "featured" && !article.featured) return false;
    if (filter !== "all" && filter !== "featured" && article.category !== filter) return false;
    const text = [article.title, article.description, ...article.tags].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
