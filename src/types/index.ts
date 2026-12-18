/** Screens the navigation system can open. "home" is always the bottom of the stack. */
export type ScreenId =
  | "home"
  | "menu"
  | "locations"
  | "gacha"
  | "inventory"
  | "characters"
  | "story"
  | "show"
  | "missions"
  | "gifts"
  | "settings"
  | "saveData"
  | "documents"
  | "about"
  | "projects"
  | "article";

/** Position of an NPC inside the stage. x/y are percentages; y marks where the feet touch the ground. */
export interface NpcPosition {
  x: number;
  y: number;
  scale: number;
}

/** How a character's dialogue reaction sprite moves while they are speaking. */
export type ReactionStyle = "squish" | "spin" | "wobble" | "rocker";

export interface Character {
  id: string;
  name: string;
  /** Normal sprite shown in the world and everywhere outside dialogue, e.g. "assets/characters/rowlet_front.gif". */
  sprite: string;
  /** Optional alternate normal pose, used in the archive or as a dialogue reaction for characters without a GIF. */
  altSprite?: string;
  /** Animated reaction GIF shown only while this character is speaking in dialogue. */
  reactionGif?: string;
  /** CSS animation applied to the dialogue reaction sprite. Defaults to "squish". */
  reactionStyle?: ReactionStyle;
  /** Keeps hard pixel edges when a small pixel-art sprite is scaled up. */
  pixelated?: boolean;
  /** Id of the location where this character stands. */
  location: string;
  position: NpcPosition;
  /** First dialogue shown, one string per box. */
  dialogue: string[];
  /** Additional multi-line dialogue sets shown on later talks. */
  dialogueSets?: string[][];
  /** Short lines shown in little speech bubbles above the character from time to time. */
  chatter?: string[];
  description: string;
  personality?: string;
  /** If false, the character only appears after being unlocked (for example by a mission). */
  initiallyVisible: boolean;
  /** Optional screen to open once the dialogue is finished. */
  afterDialogue?: ScreenId;
}

export interface Background {
  id: string;
  name: string;
  /** Path relative to the public folder. */
  image: string;
  locationId: string;
  unlockedByDefault: boolean;
  /** If set, only these NPCs are shown on this background. If omitted, every NPC of the location is shown. */
  npcIds?: string[];
}

/** Something in a location that can be clicked, such as a notice board. */
export interface InteractiveObject {
  id: string;
  name: string;
  /** Center of the clickable area, as percentages of the stage. */
  position: { x: number; y: number };
  /** Size of the clickable area, as percentages of the stage. */
  size: { width: number; height: number };
  dialogue: string[];
  /** Hidden objects show no sparkle, so visitors have to find them. */
  hidden?: boolean;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  unlockedByDefault: boolean;
  /** Shown on the location card while the location is locked. */
  unlockHint?: string;
  objects?: InteractiveObject[];
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  /** Path relative to the public folder. A gradient is used when missing. */
  image?: string;
  destination: ScreenId;
  /** With destination "show": opens this article directly. */
  articleId?: string;
  active: boolean;
  /** ISO dates, both optional. */
  startDate?: string;
  endDate?: string;
}

// ---- rewards, missions and gifts ----

/** Everything a mission or gift can hand out. Every field is optional. */
export interface Reward {
  crystals?: number;
  experience?: number;
  unlockLocationId?: string;
  unlockBackgroundId?: string;
  unlockCharacterId?: string;
}

/** "once" rewards can be claimed a single time, "daily" rewards again every local calendar day. */
export type ClaimCycle = "once" | "daily";

export type MissionCategory = "daily" | "exploration" | "reading" | "character" | "special";

/** A number read from the player's progress. The "daily" ones count from midnight (local time). */
export type MissionMetric =
  | "charactersDiscovered"
  | "locationsVisited"
  | "objectsDiscovered"
  | "hiddenObjectsDiscovered"
  | "cardsCollected"
  | "totalPulls"
  | "dailyActiveSeconds"
  | "dailyConversations"
  | "dailyPulls"
  | "articlesRead";

export type MissionRequirement =
  /** Reach `target` on a metric. "all" means every item that exists in the content data. */
  | {
      type: "metric";
      metric: MissionMetric;
      target: number | "all";
      /** Only for "articlesRead": count articles of this category. */
      articleCategory?: ArticleCategory;
    }
  | { type: "visitScreen"; screen: ScreenId };

export interface Mission {
  id: string;
  title: string;
  description: string;
  category: MissionCategory;
  requirement: MissionRequirement;
  reward: Reward;
}

export interface Gift {
  id: string;
  title: string;
  description: string;
  cycle: ClaimCycle;
  reward: Reward;
}

// ---- gacha ----

export type Rarity = 1 | 2 | 3 | 4;

export interface Card {
  id: string;
  name: string;
  rarity: Rarity;
  /** Optional link to a character, shown on the card. */
  characterId?: string;
  /** Path relative to the public folder. A gradient is used when missing. */
  image: string;
}

export interface GachaBanner {
  id: string;
  name: string;
  description: string;
  /** Path relative to the public folder. A gradient is used when missing. */
  image?: string;
  /** Hidden when false. */
  active: boolean;
  singlePullCost: number;
  tenPullCost: number;
  /** Chance in percent per rarity. Must add up to 100. */
  rates: Record<Rarity, number>;
  /** Cards that can be drawn from this banner. */
  cardIds: string[];
  /** Cards that are drawn more often than other cards of the same rarity. */
  featuredCardIds?: string[];
  /** How many times more likely a featured card is. Defaults to 3. */
  featuredWeight?: number;
  /** The tenth card of a ten-pull is at least this rare. Defaults to 2. */
  tenPullGuaranteeRarity?: Rarity;
}

// ---- portfolio content ----

export interface ExternalLink {
  label: string;
  /** Links with an empty url are not shown. */
  url: string;
}

export interface Profile {
  name: string;
  tagline: string;
  /** Optional character sprite shown in the home HUD avatar frame. */
  avatar?: string;
  /** One string per paragraph. */
  bio: string[];
  skills: { group: string; items: string[] }[];
  links: ExternalLink[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  links: ExternalLink[];
}

export type StorySection = "personal" | "documents";

export interface StoryEntry {
  id: string;
  title: string;
  summary: string;
  section: StorySection;
  /** Markdown file name inside src/content/stories/. */
  file: string;
}

export type ArticleCategory = "blog" | "writeup" | "project" | "devlog" | "tutorial" | "misc";

export interface Article {
  /** Also used as the slug. */
  id: string;
  title: string;
  description: string;
  /** Path relative to the public folder. A gradient is used when missing. */
  thumbnail?: string;
  category: ArticleCategory;
  tags: string[];
  /** Publication date, "YYYY-MM-DD". */
  date: string;
  readingMinutes: number;
  /** Markdown file name inside src/content/articles/. */
  file: string;
  featured?: boolean;
}

export interface ConversationLine {
  /** Character id of the speaker; must be one of the conversation's participants. */
  speaker: string;
  text: string;
}

/** A short scene between two characters in the same location. They walk next to each other to talk. */
export interface Conversation {
  id: string;
  location: string;
  participants: [string, string];
  lines: ConversationLine[];
}

export interface GameContent {
  profile: Profile;
  projects: Project[];
  stories: StoryEntry[];
  articles: Article[];
  characters: Character[];
  backgrounds: Background[];
  locations: Location[];
  events: GameEvent[];
  missions: Mission[];
  gifts: Gift[];
  cards: Card[];
  banners: GachaBanner[];
  conversations?: Conversation[];
}

export interface Settings {
  reducedMotion: boolean;
  animationQuality: "high" | "low";
  soundEnabled: boolean;
}

/** Counters that start over every local calendar day. */
export interface DailyStats {
  /** Local date the counters belong to, e.g. "2026-12-16". Older dates mean the counters are stale. */
  dateKey: string;
  activeSeconds: number;
  conversations: number;
  pulls: number;
}

/** Everything that is written to the save file. */
export interface PlayerProgress {
  version: number;
  playerName: string;
  crystals: number;
  experience: number;
  discoveredCharacterIds: string[];
  /** How many dialogue lines the player has read, per character id. */
  dialogueProgress: Record<string, number>;
  discoveredObjectIds: string[];
  visitedLocationIds: string[];
  unlockedCharacterIds: string[];
  unlockedBackgroundIds: string[];
  unlockedLocationIds: string[];
  currentLocationId: string | null;
  lastBackgroundId: string | null;
  /** Background the player pinned for a location (location id -> background id). Unset means random. */
  preferredBackgroundIds: Record<string, string>;
  readArticleIds: string[];
  /** Screens the player has opened at least once (for "visit" missions). */
  visitedScreenIds: string[];
  /** Claimed rewards: claim id ("mission:<id>" or "gift:<id>") -> cycle key ("once" or a date). */
  claimedRewards: Record<string, string>;
  /** How many copies of each card the player owns, per card id. */
  cardCollection: Record<string, number>;
  totalPulls: number;
  daily: DailyStats;
  settings: Settings;
}
