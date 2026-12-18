import type {
  Article,
  ArticleCategory,
  Background,
  Card,
  Character,
  Conversation,
  GachaBanner,
  GameContent,
  GameEvent,
  Gift,
  Location,
  Mission,
  Rarity,
  Reward,
} from "../../types";

const RARITIES: Rarity[] = [1, 2, 3, 4];
const RATE_TOLERANCE = 0.001;

const FALLBACK_DIALOGUE = "...";

type ContentWarning = (message: string) => void;

/** Keeps the first entry for each id and reports the rest. */
function removeDuplicateIds<T extends { id: string }>(
  items: T[],
  label: string,
  warn: ContentWarning,
): T[] {
  const seenIds = new Set<string>();
  return items.filter((item) => {
    if (seenIds.has(item.id)) {
      warn(`Duplicate ${label} id "${item.id}" was ignored.`);
      return false;
    }
    seenIds.add(item.id);
    return true;
  });
}

function isValidPosition(character: Character): boolean {
  const { x, y, scale } = character.position;
  return [x, y, scale].every(Number.isFinite) && scale > 0;
}

const isPositiveInteger = (value: number) => Number.isInteger(value) && value > 0;

/** Removes unlock references that point at content that does not exist. */
function cleanReward(reward: Reward, owner: string, content: GameContent, warn: ContentWarning): Reward {
  const cleaned = { ...reward };
  const references = [
    ["unlockLocationId", content.locations],
    ["unlockBackgroundId", content.backgrounds],
    ["unlockCharacterId", content.characters],
  ] as const;
  for (const [field, items] of references) {
    const id = cleaned[field];
    if (id && !items.some((item) => item.id === id)) {
      warn(`${owner} has a reward with unknown ${field} "${id}". The unlock was ignored.`);
      delete cleaned[field];
    }
  }
  return cleaned;
}

function cleanCards(rawCards: Card[], characters: Character[], warn: ContentWarning): Card[] {
  return removeDuplicateIds(rawCards, "card", warn)
    .filter((card) => {
      if (RARITIES.includes(card.rarity)) return true;
      warn(`Card "${card.id}" has an invalid rarity "${String(card.rarity)}".`);
      return false;
    })
    .map((card) => {
      if (!card.characterId || characters.some((character) => character.id === card.characterId)) return card;
      warn(`Card "${card.id}" uses unknown character "${card.characterId}".`);
      return { ...card, characterId: undefined };
    });
}

/** A banner is only usable if its costs, rates and card pool are consistent; otherwise it is skipped. */
function cleanBanners(rawBanners: GachaBanner[], cards: Card[], warn: ContentWarning): GachaBanner[] {
  const cardsById = new Map(cards.map((card) => [card.id, card]));
  const banners: GachaBanner[] = [];

  for (const banner of removeDuplicateIds(rawBanners, "banner", warn)) {
    const skip = (reason: string) => warn(`Banner "${banner.id}" was skipped: ${reason}`);

    if (!isPositiveInteger(banner.singlePullCost) || !isPositiveInteger(banner.tenPullCost)) {
      skip("pull costs must be positive whole numbers.");
      continue;
    }
    const rates = RARITIES.map((rarity) => banner.rates[rarity]);
    if (rates.some((rate) => !Number.isFinite(rate) || rate < 0)) {
      skip("every rarity needs a rate of 0 or more.");
      continue;
    }
    const rateTotal = rates.reduce((sum, rate) => sum + rate, 0);
    if (Math.abs(rateTotal - 100) > RATE_TOLERANCE) {
      skip(`rates add up to ${rateTotal}, not 100.`);
      continue;
    }

    const cardIds = [...new Set(banner.cardIds)].filter((id) => {
      if (cardsById.has(id)) return true;
      warn(`Banner "${banner.id}" lists unknown card "${id}". It was ignored.`);
      return false;
    });
    const missingRarity = RARITIES.find(
      (rarity) => banner.rates[rarity] > 0 && !cardIds.some((id) => cardsById.get(id)?.rarity === rarity),
    );
    if (missingRarity) {
      skip(`it has a rate for ${missingRarity}-star cards but no ${missingRarity}-star card in its pool.`);
      continue;
    }

    const featuredCardIds = (banner.featuredCardIds ?? []).filter((id) => {
      if (cardIds.includes(id)) return true;
      warn(`Banner "${banner.id}" features card "${id}" which is not in its pool. It was ignored.`);
      return false;
    });
    banners.push({ ...banner, cardIds, featuredCardIds });
  }
  return banners;
}

const ARTICLE_CATEGORIES: ArticleCategory[] = ["blog", "writeup", "project", "devlog", "tutorial", "misc"];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isValidDate = (date: string) => DATE_PATTERN.test(date) && !Number.isNaN(Date.parse(date));

/** Newest first. Articles without a usable date, category or file are skipped. */
function cleanArticles(rawArticles: Article[], warn: ContentWarning): Article[] {
  return removeDuplicateIds(rawArticles, "article", warn)
    .filter((article) => {
      const problem = !ARTICLE_CATEGORIES.includes(article.category)
        ? "an unknown category"
        : !isValidDate(article.date)
          ? "an invalid date (use YYYY-MM-DD)"
          : !article.file
            ? "no content file"
            : null;
      if (problem) warn(`Article "${article.id}" has ${problem} and was skipped.`);
      return !problem;
    })
    .sort((first, second) => second.date.localeCompare(first.date));
}

function cleanEvents(rawEvents: GameEvent[], articles: Article[], warn: ContentWarning): GameEvent[] {
  return removeDuplicateIds(rawEvents, "event", warn).map((event) => {
    if (!event.articleId || articles.some((article) => article.id === event.articleId)) return event;
    warn(`Event "${event.id}" links to unknown article "${event.articleId}".`);
    return { ...event, articleId: undefined };
  });
}

function cleanMissions(rawMissions: Mission[], content: GameContent, warn: ContentWarning): Mission[] {
  return removeDuplicateIds(rawMissions, "mission", warn)
    .filter((mission) => {
      const { requirement } = mission;
      const isValid =
        requirement.type === "visitScreen" ||
        requirement.target === "all" ||
        isPositiveInteger(requirement.target);
      if (!isValid) warn(`Mission "${mission.id}" has an invalid target and was skipped.`);
      return isValid;
    })
    .map((mission) => ({ ...mission, reward: cleanReward(mission.reward, `Mission "${mission.id}"`, content, warn) }));
}

function cleanGifts(rawGifts: Gift[], content: GameContent, warn: ContentWarning): Gift[] {
  return removeDuplicateIds(rawGifts, "gift", warn).map((gift) => ({
    ...gift,
    reward: cleanReward(gift.reward, `Gift "${gift.id}"`, content, warn),
  }));
}

/** Keeps conversations whose location and participants exist and whose lines are spoken by a participant. */
function cleanConversations(
  rawConversations: Conversation[],
  locations: Location[],
  characters: Character[],
  warn: ContentWarning,
): Conversation[] {
  const locationIds = new Set(locations.map((location) => location.id));
  const characterIds = new Set(characters.map((character) => character.id));
  return removeDuplicateIds(rawConversations, "conversation", warn).filter((conversation) => {
    if (!locationIds.has(conversation.location)) {
      warn(`Conversation "${conversation.id}" uses unknown location "${conversation.location}".`);
      return false;
    }
    const participants = conversation.participants;
    if (
      !Array.isArray(participants) ||
      participants.length !== 2 ||
      participants.some((id) => !characterIds.has(id))
    ) {
      warn(`Conversation "${conversation.id}" needs two known character ids as participants.`);
      return false;
    }
    const lines = conversation.lines.filter((line) => {
      if (participants.includes(line.speaker)) return true;
      warn(`Conversation "${conversation.id}" has a line by "${line.speaker}", who is not a participant.`);
      return false;
    });
    if (lines.length === 0) {
      warn(`Conversation "${conversation.id}" has no valid lines and was skipped.`);
      return false;
    }
    return true;
  });
}

/**
 * Cleans up hand-written content so one bad entry cannot crash the site:
 * duplicate ids, unknown location references, bad positions and empty dialogue are handled here.
 */
export function loadContent(
  rawContent: GameContent,
  warn: ContentWarning = (message) => console.warn(`[content] ${message}`),
): GameContent {
  const locations: Location[] = removeDuplicateIds(rawContent.locations, "location", warn);
  const locationIds = new Set(locations.map((location) => location.id));

  const backgrounds: Background[] = removeDuplicateIds(
    rawContent.backgrounds,
    "background",
    warn,
  ).filter((background) => {
    if (locationIds.has(background.locationId)) return true;
    warn(`Background "${background.id}" uses unknown location "${background.locationId}".`);
    return false;
  });

  const characters: Character[] = removeDuplicateIds(rawContent.characters, "character", warn)
    .filter((character) => {
      if (!locationIds.has(character.location)) {
        warn(`Character "${character.id}" uses unknown location "${character.location}".`);
        return false;
      }
      if (!isValidPosition(character)) {
        warn(`Character "${character.id}" has an invalid position.`);
        return false;
      }
      return true;
    })
    .map((character) => {
      if (character.dialogue.length > 0) return character;
      warn(`Character "${character.id}" has no dialogue.`);
      return { ...character, dialogue: [FALLBACK_DIALOGUE] };
    });

  const seenObjectIds = new Set<string>();
  const locationsWithValidObjects = locations.map((location) => {
    if (!location.objects) return location;
    const objects = location.objects
      .filter((object) => {
        if (seenObjectIds.has(object.id)) {
          warn(`Duplicate object id "${object.id}" was ignored.`);
          return false;
        }
        seenObjectIds.add(object.id);
        return true;
      })
      .map((object) => {
        if (object.dialogue.length > 0) return object;
        warn(`Object "${object.id}" has no dialogue.`);
        return { ...object, dialogue: [FALLBACK_DIALOGUE] };
      });
    return { ...location, objects };
  });

  const articles = cleanArticles(rawContent.articles, warn);
  const events = cleanEvents(rawContent.events, articles, warn);

  const cards = cleanCards(rawContent.cards, characters, warn);
  const banners = cleanBanners(rawContent.banners, cards, warn);

  // Rewards are checked against the already-cleaned world content, so they can never unlock something missing.
  const world: GameContent = {
    profile: rawContent.profile,
    projects: removeDuplicateIds(rawContent.projects, "project", warn),
    stories: removeDuplicateIds(rawContent.stories, "story", warn),
    articles,
    characters,
    backgrounds,
    locations: locationsWithValidObjects,
    events,
    missions: [],
    gifts: [],
    cards,
    banners,
    conversations: cleanConversations(rawContent.conversations ?? [], locationsWithValidObjects, characters, warn),
  };
  return {
    ...world,
    missions: cleanMissions(rawContent.missions, world, warn),
    gifts: cleanGifts(rawContent.gifts, world, warn),
  };
}
