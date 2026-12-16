import { useEffect } from "react";
import { playSound } from "../systems/audio/sound";

/** One listener gives every button and link the same click sound. */
export function useClickSound() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if ((event.target as Element).closest("button:not(:disabled), a[href]")) playSound("click");
    };
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);
}
