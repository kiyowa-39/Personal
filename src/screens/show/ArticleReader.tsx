import { useCallback } from "react";
import { MarkdownDocument } from "../../components/content/MarkdownDocument";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { useProgress } from "../../state/ProgressContext";
import { ARTICLE_CATEGORY_LABELS } from "../../systems/content/filterArticles";
import type { Article } from "../../types";

export function ArticleReader({ article }: { article: Article }) {
  const { progress, markArticleRead } = useProgress();
  const markRead = useCallback(() => markArticleRead(article.id), [article.id, markArticleRead]);
  const isRead = progress.readArticleIds.includes(article.id);

  return (
    <ScreenFrame title={ARTICLE_CATEGORY_LABELS[article.category]}>
      <MarkdownDocument
        folder="articles"
        file={article.file}
        onReadToEnd={markRead}
        header={
          <header>
            <h2 className="document__title">{article.title}</h2>
            <p className="document__meta">
              {article.date} · {article.readingMinutes} min read
              {isRead && <span className="document__read"> · Read ✓</span>}
            </p>
          </header>
        }
      />
    </ScreenFrame>
  );
}
