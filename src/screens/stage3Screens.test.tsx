import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { gameContent } from "../data";
import { NavigationProvider } from "../state/NavigationContext";
import { ProgressProvider } from "../state/ProgressContext";
import { GachaScreen } from "./gacha/GachaScreen";
import { GiftsScreen } from "./gifts/GiftsScreen";
import { MissionsScreen } from "./missions/MissionsScreen";

function render(screen: JSX.Element): string {
  return renderToString(
    <ProgressProvider>
      <NavigationProvider>{screen}</NavigationProvider>
    </ProgressProvider>,
  );
}

describe("stage 3 screens render from data", () => {
  it("lists missions of the first category", () => {
    const html = render(<MissionsScreen />);
    const dailyMissions = gameContent.missions.filter((mission) => mission.category === "daily");
    expect(dailyMissions.length).toBeGreaterThan(0);
    for (const mission of dailyMissions) expect(html).toContain(mission.title);
  });

  it("lists every gift with a claim button", () => {
    const html = render(<GiftsScreen />);
    for (const gift of gameContent.gifts) expect(html).toContain(gift.title);
    expect(html).toContain("Claim");
  });

  it("shows the first banner with its rates, costs and pull buttons", () => {
    const html = render(<GachaScreen />);
    const banner = gameContent.banners[0];
    expect(html).toContain(banner.name);
    expect(html).toContain("Drop rates");
    expect(html).toContain(`${banner.singlePullCost} crystals`);
    expect(html).toContain(`${banner.tenPullCost} crystals`);
    expect(html).toContain("Pull x1");
  });

  it("offers a tab per banner", () => {
    const html = render(<GachaScreen />);
    for (const banner of gameContent.banners.filter((item) => item.active)) expect(html).toContain(banner.name);
  });
});
