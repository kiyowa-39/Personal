import { describe, expect, it } from "vitest";
import { getMissionProgress } from "../systems/missions/missions";
import { parseSave } from "../systems/save/saveStorage";
import { makeContent, makeProgress } from "../systems/testHelpers";
import type { Article, Mission } from "../types";
import { progressReducer } from "./progressReducer";

const article: Article = {
  id: "w1", title: "W", description: "", category: "writeup", tags: [],
  date: "2026-01-01", readingMinutes: 1, file: "w.md",
};
const content = makeContent({ articles: [article, { ...article, id: "b1", category: "blog" }] });
const mission: Mission = {
  id: "m", title: "", description: "", category: "reading", reward: {},
  requirement: { type: "metric", metric: "articlesRead", target: "all", articleCategory: "writeup" },
};

describe("reading progress", () => {
  it("completes a category mission only with articles of that category", () => {
    const readBlog = progressReducer(makeProgress(), { type: "markArticleRead", articleId: "b1" });
    expect(getMissionProgress(mission, readBlog, content, "2026-01-01").status).toBe("in_progress");

    const readWriteup = progressReducer(readBlog, { type: "markArticleRead", articleId: "w1" });
    expect(getMissionProgress(mission, readWriteup, content, "2026-01-01").status).toBe("claimable");
  });

  it("records an article once and can pin or unpin a background", () => {
    const once = progressReducer(makeProgress(), { type: "markArticleRead", articleId: "w1" });
    expect(progressReducer(once, { type: "markArticleRead", articleId: "w1" })).toBe(once);

    const pinned = progressReducer(once, { type: "setPreferredBackground", locationId: "a", backgroundId: "bg" });
    expect(pinned.preferredBackgroundIds).toEqual({ a: "bg" });
    const unpinned = progressReducer(pinned, { type: "setPreferredBackground", locationId: "a", backgroundId: null });
    expect(unpinned.preferredBackgroundIds).toEqual({});
  });

  it("upgrades a version 3 save without losing progress", () => {
    const oldSave = JSON.stringify({ version: 3, crystals: 777, settings: { reducedMotion: true } });
    const result = parseSave(oldSave);
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.progress.crystals).toBe(777);
    expect(result.progress.readArticleIds).toEqual([]);
    expect(result.progress.settings).toMatchObject({ reducedMotion: true, soundEnabled: true });
  });
});
