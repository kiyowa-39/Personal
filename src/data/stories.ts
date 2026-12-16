import type { StoryEntry } from "../types";

/**
 * The "Personal Story" and "Documents" tabs of the Story screen. Each entry points at a Markdown file
 * in src/content/stories/. The "Characters" tab is built from characters.ts. Sample content.
 */
export const storyData: StoryEntry[] = [
  {
    id: "story_first_bell",
    title: "The first bell",
    summary: "A short draft about arriving at the courtyard.",
    section: "personal",
    file: "first-bell.md",
  },
  {
    id: "doc_school_notes",
    title: "World notes: the school",
    summary: "Places, routines, and who is usually where.",
    section: "documents",
    file: "school-notes.md",
  },
];
