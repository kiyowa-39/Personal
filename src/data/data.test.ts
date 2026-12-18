import { describe, expect, it, vi } from "vitest";
import { loadContent } from "../systems/content/loadContent";
import { getDisplayedRates } from "../systems/gacha/gacha";
import { articleData } from "./articles";
import { backgroundData } from "./backgrounds";
import { bannerData } from "./banners";
import { cardData } from "./cards";
import { characterData } from "./characters";
import { conversationData } from "./conversations";
import { eventData } from "./events";
import { giftData } from "./gifts";
import { locationData } from "./locations";
import { missionData } from "./missions";
import { profileData } from "./profile";
import { projectData } from "./projects";
import { storyData } from "./stories";

/** Catches typos in the data files (unknown ids, bad rates) as soon as the tests run. */
describe("sample content data", () => {
  const warn = vi.fn();
  const content = loadContent(
    {
      profile: profileData,
      projects: projectData,
      stories: storyData,
      articles: articleData,
      characters: characterData,
      backgrounds: backgroundData,
      locations: locationData,
      events: eventData,
      missions: missionData,
      gifts: giftData,
      cards: cardData,
      banners: bannerData,
      conversations: conversationData,
    },
    warn,
  );

  it("passes validation without any warnings", () => {
    expect(warn).not.toHaveBeenCalled();
  });

  it("keeps every banner, mission, gift and card", () => {
    expect(content.banners).toHaveLength(bannerData.length);
    expect(content.missions).toHaveLength(missionData.length);
    expect(content.gifts).toHaveLength(giftData.length);
    expect(content.cards).toHaveLength(cardData.length);
  });

  it("has a banner rate for every card rarity it can draw", () => {
    const cardsById = new Map(content.cards.map((card) => [card.id, card]));
    for (const banner of content.banners) {
      const total = getDisplayedRates(banner, cardsById).reduce((sum, rate) => sum + rate.percent, 0);
      expect(total).toBe(100);
    }
  });

  it("has a Markdown file for every article and story", () => {
    const articleFiles = Object.keys(import.meta.glob("../content/articles/*.md"));
    const storyFiles = Object.keys(import.meta.glob("../content/stories/*.md"));
    for (const article of content.articles) expect(articleFiles).toContain(`../content/articles/${article.file}`);
    for (const story of content.stories) expect(storyFiles).toContain(`../content/stories/${story.file}`);
  });

  it("makes every locked location and character obtainable through a mission", () => {
    const rewards = content.missions.map((mission) => mission.reward);
    for (const location of content.locations.filter((item) => !item.unlockedByDefault)) {
      expect(rewards.some((reward) => reward.unlockLocationId === location.id)).toBe(true);
    }
    for (const character of content.characters.filter((item) => !item.initiallyVisible)) {
      expect(rewards.some((reward) => reward.unlockCharacterId === character.id)).toBe(true);
    }
  });
});
