import type { ReactNode } from "react";
import { useNavigation } from "../../state/NavigationContext";

interface ScreenFrameProps {
  title: string;
  children: ReactNode;
}

/** Shared frame for every full-screen panel: title, back button and a scrolling content area. */
export function ScreenFrame({ title, children }: ScreenFrameProps) {
  const { back, goHome } = useNavigation();

  return (
    <section className="screen-frame" aria-label={title}>
      <header className="screen-frame__header">
        <button type="button" className="button" onClick={back}>
          ◀ Back
        </button>
        <h1 className="screen-frame__title">{title}</h1>
        <button type="button" className="button" onClick={goHome}>
          Home
        </button>
      </header>
      <div className="screen-frame__content">{children}</div>
    </section>
  );
}
