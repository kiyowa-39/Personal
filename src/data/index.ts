import { loadContent } from "../systems/content/loadContent";
import { articleData } from "./articles";
import { backgroundData } from "./backgrounds";
import { bannerData } from "./banners";
import { cardData } from "./cards";
import { characterData } from "./characters";
import { eventData } from "./events";
import { giftData } from "./gifts";
import { locationData } from "./locations";
import { missionData } from "./missions";
import { profileData } from "./profile";
import { projectData } from "./projects";
import { storyData } from "./stories";

/** The validated content the whole app reads from. Bad entries are logged and skipped. */
export const gameContent = loadContent({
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
});
