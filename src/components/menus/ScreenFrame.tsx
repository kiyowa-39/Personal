import type { ReactNode } from "react";
import { useNavigation } from "../../state/NavigationContext";
import { ArrowLeftIcon, HouseIcon } from "../Icons";

interface ScreenFrameProps {
  title: string;
  children: ReactNode;
}

/** Shared frame for every full-screen section: an angled white modal panel with a skewed BACK button. */
export function ScreenFrame({ title, children }: ScreenFrameProps) {
  const { back, goHome } = useNavigation();

  return (
    <section className="screen-frame" aria-label={title}>
      <div className="screen-frame__panel">
        <header className="screen-frame__header">
          <button
            type="button"
            className="screen-frame__nav screen-frame__nav--back"
            onClick={back}
            aria-label="Back"
            title="Back"
          >
            <span className="screen-frame__nav-inner">
              <ArrowLeftIcon />
              <span className="screen-frame__back-label">BACK</span>
            </span>
          </button>
          <h1 className="screen-frame__title">
            <span className="screen-frame__title-kicker">SEKAI</span>
            <span className="screen-frame__title-text">{title}</span>
          </h1>
          <button
            type="button"
            className="screen-frame__nav screen-frame__nav--home"
            onClick={goHome}
            aria-label="Home"
            title="Home"
          >
            <span className="screen-frame__nav-inner">
              <HouseIcon />
            </span>
          </button>
        </header>
        <div className="screen-frame__content">{children}</div>
      </div>
    </section>
  );
}
