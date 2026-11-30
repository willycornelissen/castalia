interface ArticleEpigraphProps {
  epigraph?: string;
  author?: string;
  className?: string;
}

/**
 * Renders an optional highlighted epigraph or opening quote before the article body.
 */
export function ArticleEpigraph({ epigraph, author, className = '' }: ArticleEpigraphProps) {
  const trimmedEpigraph = epigraph?.trim() ?? '';
  if (!trimmedEpigraph) {
    return null;
  }

  const trimmedAuthor = author?.trim() ?? '';

  return (
    <figure className={`newspaper-epigraph ${className}`.trim()}>
      <blockquote className="newspaper-epigraph-quote">{trimmedEpigraph}</blockquote>
      {trimmedAuthor && (
        <figcaption className="newspaper-epigraph-author">— {trimmedAuthor}</figcaption>
      )}
    </figure>
  );
}
