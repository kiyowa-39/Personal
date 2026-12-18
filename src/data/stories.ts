import type { StoryEntry } from "../types";
import storyJson from "../content/stories.json";

/** The Personal Story and Documents tabs. Edit src/content/stories.json and src/content/stories/*.md. */
export const storyData = storyJson as StoryEntry[];
