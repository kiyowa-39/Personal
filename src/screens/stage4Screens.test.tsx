import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { gameContent } from "../data";
import { NavigationProvider } from "../state/NavigationContext";
import { ProgressProvider } from "../state/ProgressContext";
import { AboutScreen } from "./about/AboutScreen";
import { ProjectsScreen } from "./projects/ProjectsScreen";
import { SettingsScreen } from "./settings/SettingsScreen";
import { ShowScreen } from "./show/ShowScreen";
import { StoryScreen } from "./story/StoryScreen";

function render(screen: JSX.Element): string {
  return renderToString(
    <ProgressProvider>
      <NavigationProvider>{screen}</NavigationProvider>
    </ProgressProvider>,
  );
}

describe("portfolio screens render from data", () => {
  it("shows the profile and only links that have a url", () => {
    const html = render(<AboutScreen />);
    expect(html).toContain(gameContent.profile.name);
    for (const link of gameContent.profile.links) expect(html.includes(`>${link.label}<`)).toBe(Boolean(link.url));
  });

  it("lists every project", () => {
    const html = render(<ProjectsScreen />);
    for (const project of gameContent.projects) expect(html).toContain(project.title);
  });

  it("lists every article on the Show screen", () => {
    const html = render(<ShowScreen />);
    for (const article of gameContent.articles) expect(html).toContain(article.title);
  });

  it("lists personal stories and offers all three tabs", () => {
    const html = render(<StoryScreen />);
    for (const story of gameContent.stories.filter((item) => item.section === "personal")) {
      expect(html).toContain(story.title);
    }
    for (const label of ["Personal Story", "Characters", "Documents"]) expect(html).toContain(label);
  });

  it("offers sound and background settings", () => {
    const html = render(<SettingsScreen />);
    expect(html).toContain("Sound effects");
    expect(html).toContain("Random");
  });
});
