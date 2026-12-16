import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ScreenId } from "../types";
import { getCurrentScreen, goBack, openScreen, type ScreenStack } from "./navigationStack";

interface NavigationContextValue {
  currentScreen: ScreenId;
  open: (screen: ScreenId) => void;
  /** The article shown by the "article" screen. */
  articleId: string | null;
  openArticle: (articleId: string) => void;
  back: () => void;
  goHome: () => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<ScreenStack>([]);

  const open = useCallback((screen: ScreenId) => setStack((current) => openScreen(current, screen)), []);
  const [articleId, setArticleId] = useState<string | null>(null);
  const openArticle = useCallback((id: string) => {
    setArticleId(id);
    setStack((current) => openScreen(current, "article"));
  }, []);
  const back = useCallback(() => setStack(goBack), []);
  const goHome = useCallback(() => setStack([]), []);

  const currentScreen = getCurrentScreen(stack);

  // Escape closes the top screen, like a back button.
  useEffect(() => {
    if (currentScreen === "home") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") back();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentScreen, back]);

  const value = useMemo(
    () => ({ currentScreen, open, back, goHome, articleId, openArticle }),
    [currentScreen, open, back, goHome, articleId, openArticle],
  );
  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationContextValue {
  const context = useContext(NavigationContext);
  if (!context) throw new Error("useNavigation must be used inside NavigationProvider");
  return context;
}
