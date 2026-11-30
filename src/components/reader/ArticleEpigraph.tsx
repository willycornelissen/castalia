interface ArticleEpigraphProps {
  epigraph?: string;
  author?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Renders an optional highlighted epigraph or opening quote for an article.
 */
export function ArticleEpigraph({
  epigraph,
  author,
  compact = false,
  className = '',
}: ArticleEpigraphProps) {
  const trimmedEpigraph = epigraph?.trim() ?? '';
  if (!trimmedEpigraph) {
    return null;
  }

  const trimmedAuthor = author?.trim() ?? '';
  const baseClass = compact ? 'newspaper-epigraph-compact' : 'newspaper-epigraph';

  return (
    <figure className={`${baseClass} ${className}`.trim()}>
      <blockquote
        className={compact ? 'newspaper-epigraph-compact-quote' : 'newspaper-epigraph-quote'}
      >
        {trimmedEpigraph}
      </blockquote>
      {trimmedAuthor && (
        <figcaption
          className={
            compact ? 'newspaper-epigraph-compact-author' : 'newspaper-epigraph-author'
          }
        >
          — {trimmedAuthor}
        </figcaption>
      )}
    </figure>
  );
}
