import type { Project } from "../types";

/** The Projects page. Add one entry per project; links with an empty url are hidden. */
export const projectData: Project[] = [
  {
    id: "project_portfolio",
    title: "This website",
    description: "A game-style portfolio where content lives in data files and Markdown.",
    tags: ["React", "TypeScript", "Vite"],
    links: [{ label: "GitHub", url: "https://github.com/kiyowa-39/Personal" }],
  },
];
