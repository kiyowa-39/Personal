import type { CSSProperties } from "react";
import { assetUrl } from "../../utils/assetPath";

/** Small ambient speech bubble using the custom bubble artwork. */
export function SpeechBubble({ text }: { text: string }) {
  const style = {
    backgroundImage: `url("${assetUrl("assets/ui/speech_bubble.webp")}")`,
  } as CSSProperties;

  return (
    <span className="npc__bubble" style={style} role="status">
      <span className="npc__bubble-text">{text}</span>
    </span>
  );
}
