import type { Conversation } from "../types";
import conversationJson from "../content/conversations.json";

/** Multi-character conversations. Edit src/content/conversations.json. */
export const conversationData = conversationJson as Conversation[];
