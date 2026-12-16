import type { ReactNode } from "react";
import type { MenuIconName } from "../../data/menu";

/** Original filled artwork. "cut" shapes are punched out in the tile colour. */
const ART: Record<MenuIconName, ReactNode> = {
  map: <><path d="M4 10l13-5 14 5 13-5v33l-13 5-14-5-13 5z" /><path className="cut" d="M16 8h2v29h-2zM30 12h2v29h-2z" /></>,
  profile: <><rect x="4" y="9" width="40" height="30" rx="4" /><circle className="cut" cx="15" cy="20" r="5" /><path className="cut" d="M8 34c1-10 13-10 14 0zM26 17h13v3H26zM26 25h13v3H26z" /></>,
  archive: <><path d="M5 7h26v34H5z" /><path className="cut" d="M11 7h8v15l-4-3-4 3z" /><circle cx="34" cy="32" r="11" /><path className="cut" d="M29 29h3v3h-3zM36 29h3v3h-3zM29 36q5 5 10 0z" /></>,
  library: <><path d="M4 10h22v5H4zM4 21h18v5H4zM4 32h14v5H4zM32 8l12 5v7l-7-3v19h-5z" /><circle cx="29" cy="36" r="8" /></>,
  shop: <><path d="M5 26h38l-4 17H9z" /><path d="M14 24L9 14l7-6 7 8-3 8zM25 24l1-17 9-3 4 12-6 8z" /><path className="cut" d="M5 29h38v3H5z" /></>,
  stamp: <><circle cx="24" cy="24" r="19" /><path className="cut" d="M16 17h4v6h-4zM28 17h4v6h-4zM14 29q10 13 20 0z" /></>,
  bag: <><path d="M16 9h16v8h-4v-4h-8v4h-4z" /><rect x="5" y="16" width="38" height="26" rx="5" /><path className="cut" d="M5 27h38v3H5zM20 24h8v9h-8z" /></>,
  projects: <path d="M4 9h15l5 6h20v27H4z" />,
  gear: <><path d="M20 3h8l1 6 5 2 5-4 6 6-4 5 2 5 2 1v8l-6 1-2 5 4 5-6 6-5-4-5 2-1 2h-8l-1-6-5-2-5 4-6-6 4-5-2-5-2-1v-8l6-1 2-5-4-5 6-6 5 4 5-2z" /><circle className="cut" cx="24" cy="25" r="7" /></>,
  save: <><path d="M6 6h30l6 6v30H6z" /><path className="cut" d="M14 6h19v12H14zM13 27h22v15H13z" /></>,
  bell: <path d="M24 4a4 4 0 014 4c7 2 9 8 9 15 0 8 4 10 5 13H6c1-3 5-5 5-13 0-7 2-13 9-15a4 4 0 014-4zM18 39h12a6 6 0 01-12 0z" />,
  code: <><circle cx="24" cy="24" r="21" /><path className="cut" d="M19 15l3 3-6 6 6 6-3 3-9-9zM29 15l9 9-9 9-3-3 6-6-6-6z" /></>,
  story: <path d="M3 10q11-5 20 2v30q-9-6-20-2zM45 10q-11-5-20 2v30q9-6 20-2z" />,
  docs: <><path d="M9 4h20l11 11v29H9z" /><path className="cut" d="M15 20h19v3H15zM15 28h19v3H15zM15 36h12v3H15z" /></>,
  home: <path d="M24 5l21 19h-6v19H29V30H19v13H9V24H3z" />,
};

export function MenuArt({ name }: { name: MenuIconName }) {
  return (
    <svg className="menu-tile__art" viewBox="0 0 48 48" aria-hidden="true">
      {ART[name]}
    </svg>
  );
}
