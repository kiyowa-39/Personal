import type { Article } from "../types";
import articleJson from "../content/articles.json";

/**
 * Everything listed on the Show screen. Edit src/content/articles.json and the Markdown files
 * in src/content/articles/.
 */
export const articleData = articleJson as Article[];
