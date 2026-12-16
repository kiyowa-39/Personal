import type { Article } from "../types";

/**
 * Everything listed on the Show screen. To publish, add a Markdown file to src/content/articles/
 * and an entry here. The list is sorted by date automatically. Sample content.
 */
export const articleData: Article[] = [
  {
    id: "intro-to-web-recon",
    title: "Writeup: The hidden door",
    description: "A sample web challenge: finding what a page does not link to.",
    thumbnail: "assets/thumbnails/writeup.svg",
    category: "writeup",
    tags: ["ctf", "web"],
    date: "2026-12-10",
    readingMinutes: 3,
    file: "hidden-door.md",
    featured: true,
  },
  {
    id: "building-this-site",
    title: "Building a website that plays like a game",
    description: "Why the content of this site lives in plain data files.",
    thumbnail: "assets/thumbnails/devlog.svg",
    category: "devlog",
    tags: ["react", "design"],
    date: "2026-12-02",
    readingMinutes: 2,
    file: "building-this-site.md",
  },
  {
    id: "hello-world",
    title: "Hello from the courtyard",
    description: "The first blog entry.",
    thumbnail: "assets/thumbnails/blog.svg",
    category: "blog",
    tags: ["personal"],
    date: "2026-11-20",
    readingMinutes: 1,
    file: "hello-world.md",
  },
];
