import { useState } from "react";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { gameContent } from "../../data";
import { useNavigation } from "../../state/NavigationContext";
import { useProgress } from "../../state/ProgressContext";
import { ARTICLE_CATEGORY_LABELS, filterArticles, type ArticleFilter } from "../../systems/content/filterArticles";
import type { Article, ArticleCategory } from "../../types";
import { assetUrl } from "../../utils/assetPath";
import { ArticleReader } from "./ArticleReader";

/** Only categories that have articles get a filter button. */
function getFilters(articles: Article[]): { id: ArticleFilter; label: string }[] {
  const categories = (Object.keys(ARTICLE_CATEGORY_LABELS) as ArticleCategory[])
    .filter((category) => articles.some((article) => article.category === category))
    .map((category) => ({ id: category, label: ARTICLE_CATEGORY_LABELS[category] }));
  const featured = articles.some((article) => article.featured)
    ? [{ id: "featured" as const, label: "★ Featured" }]
    : [];
  return [{ id: "all", label: "All" }, ...featured, ...categories];
}

const thumbnailStyle = (article: Article) =>
  article.thumbnail ? { backgroundImage: `url("${assetUrl(article.thumbnail)}")` } : undefined;

/**
 * Song-select style list of articles. It stays mounted while an article is being read,
 * so the search, filter and selection are still there on the way back.
 */
export function ShowScreen() {
  const { currentScreen, articleId, openArticle } = useNavigation();
  const { progress } = useProgress();
  const [filter, setFilter] = useState<ArticleFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const openedArticle = gameContent.articles.find((article) => article.id === articleId);
  const matches = filterArticles(gameContent.articles, filter, search);
  const selected =
    matches.find((article) => article.id === selectedId) ?? matches.find((article) => article.featured) ?? matches[0];

  return (
    <>
      <ScreenFrame title="Show">
        <div className="show-toolbar">
          <div className="tab-bar tab-bar--small" role="group" aria-label="Categories">
            {getFilters(gameContent.articles).map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                className={`tab-bar__tab ${filter === id ? "tab-bar__tab--active" : ""}`}
                onClick={() => setFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="show-search"
            placeholder="Search"
            aria-label="Search articles"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {!selected ? (
          <p className="placeholder-text">No articles match.</p>
        ) : (
          <div className="show-layout">
            <ul className="show-list">
              {matches.map((article) => (
                <li key={article.id}>
                  <button
                    type="button"
                    className={`show-entry ${article.id === selected.id ? "show-entry--selected" : ""}`}
                    aria-current={article.id === selected.id}
                    onClick={() => setSelectedId(article.id)}
                  >
                    <span className="show-entry__thumbnail" style={thumbnailStyle(article)} />
                    <span className="show-entry__text">
                      <strong>{article.title}</strong>
                      <small>
                        {ARTICLE_CATEGORY_LABELS[article.category]} · {article.date}
                      </small>
                    </span>
                    {progress.readArticleIds.includes(article.id) && <span className="show-entry__mark">✓</span>}
                    {article.featured && <span className="show-entry__star">★</span>}
                  </button>
                </li>
              ))}
            </ul>
            <section key={selected.id} className="show-jacket" aria-label="Selected article">
              <div className="show-jacket__art" style={thumbnailStyle(selected)} />
              <h2 className="show-jacket__title">{selected.title}</h2>
              <p className="show-jacket__description">{selected.description}</p>
              <p className="show-jacket__meta">
                {selected.date} · {selected.readingMinutes} min read
              </p>
              <ul className="tag-list">
                {selected.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <button type="button" className="button button--primary" onClick={() => openArticle(selected.id)}>
                Read
              </button>
            </section>
          </div>
        )}
      </ScreenFrame>
      {currentScreen === "article" && openedArticle && <ArticleReader article={openedArticle} />}
    </>
  );
}
