import type { ExternalLink } from "../../types";

/** Buttons for external links. Links without a url are left out. */
export function LinkList({ links }: { links: ExternalLink[] }) {
  const usableLinks = links.filter((link) => link.url);
  if (usableLinks.length === 0) return null;
  return (
    <ul className="link-list">
      {usableLinks.map((link) => (
        <li key={link.label}>
          <a className="button" href={link.url} target="_blank" rel="noreferrer">
            {link.label} ↗
          </a>
        </li>
      ))}
    </ul>
  );
}
