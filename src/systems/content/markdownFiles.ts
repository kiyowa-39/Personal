/** Markdown files in src/content/. Each one becomes its own small download. */
const FILES = {
  articles: import.meta.glob<string>("../../content/articles/*.md", { query: "?raw", import: "default" }),
  stories: import.meta.glob<string>("../../content/stories/*.md", { query: "?raw", import: "default" }),
};

export type ContentFolder = keyof typeof FILES;

export function loadMarkdown(folder: ContentFolder, file: string): Promise<string> {
  const load = FILES[folder][`../../content/${folder}/${file}`];
  return load ? load() : Promise.reject(new Error(`Missing content file: ${folder}/${file}`));
}
