import { describe, expect, it } from "vitest";
import type { Article } from "../../types";
import { filterArticles } from "./filterArticles";

const base: Article = {
  id: "a", title: "Hidden Door", description: "A web challenge", category: "writeup",
  tags: ["ctf"], date: "2026-01-01", readingMinutes: 1, file: "a.md",
};
const articles: Article[] = [base, { ...base, id: "b", title: "Diary", description: "", category: "blog", tags: [], featured: true }];
const ids = (list: Article[]) => list.map((article) => article.id);

describe("filterArticles", () => {
  it("filters by category and featured flag", () => {
    expect(ids(filterArticles(articles, "all", ""))).toEqual(["a", "b"]);
    expect(ids(filterArticles(articles, "blog", ""))).toEqual(["b"]);
    expect(ids(filterArticles(articles, "featured", ""))).toEqual(["b"]);
  });

  it("requires every search word, ignoring case, across title, description and tags", () => {
    expect(ids(filterArticles(articles, "all", "DOOR ctf"))).toEqual(["a"]);
    expect(filterArticles(articles, "all", "door diary")).toEqual([]);
  });
});
