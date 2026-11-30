import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';

const PULLQUOTE_MARKER_PREFIX = /^\s*\[!DESTAQUE\]\s*(?:\r?\n)?/i;
const AUTHOR_PARAGRAPH_PATTERN = /^\s*(?:—|--)\s*(.+)$/s;

export interface ParsedBlockquote {
  isPullquote: boolean;
  content: ReactNode[];
  author: string;
}

function extractPlainText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return '';
}

function stripMarkerFromFirstParagraph(
  element: ReactElement<{ children?: ReactNode }>
): { matched: boolean; stripped: ReactElement<{ children?: ReactNode }> | null } {
  const childArray = Children.toArray(element.props.children);
  if (childArray.length === 0) {
    return { matched: false, stripped: element };
  }

  const [firstChild, ...rest] = childArray;
  if (typeof firstChild !== 'string' || !PULLQUOTE_MARKER_PREFIX.test(firstChild)) {
    return { matched: false, stripped: element };
  }

  const cleanedFirst = firstChild.replace(PULLQUOTE_MARKER_PREFIX, '');
  let remainingChildren = cleanedFirst ? [cleanedFirst, ...rest] : [...rest];

  // Trailing spaces after [!DESTAQUE] produce a leading <br />; strip it when marker was standalone
  if (
    !cleanedFirst &&
    remainingChildren.length > 0 &&
    isValidElement(remainingChildren[0]) &&
    remainingChildren[0].type === 'br'
  ) {
    remainingChildren = remainingChildren.slice(1);
  }

  const hasVisibleContent = remainingChildren.some(
    (child) => !(typeof child === 'string' && child.trim() === '')
  );
  if (!hasVisibleContent) {
    return { matched: true, stripped: null };
  }

  return {
    matched: true,
    stripped: cloneElement(element, undefined, ...remainingChildren),
  };
}

/**
 * Inspects ReactMarkdown blockquote children to detect `[!DESTAQUE]` pull-quotes
 * and optional trailing `— Author` attribution lines while keeping inline formatting intact.
 */
export function parseBlockquoteChildren(children: ReactNode): ParsedBlockquote {
  const nodes = Children.toArray(children).filter(
    (node) => !(typeof node === 'string' && node.trim() === '')
  );

  if (nodes.length === 0) {
    return { isPullquote: false, content: [], author: '' };
  }

  let isPullquote = false;
  const remaining = [...nodes];
  const first = remaining[0];

  if (isValidElement<{ children?: ReactNode }>(first) && first.type === 'p') {
    const { matched, stripped } = stripMarkerFromFirstParagraph(first);
    if (matched) {
      isPullquote = true;
      if (stripped) {
        remaining[0] = stripped;
      } else {
        remaining.shift();
      }
    }
  } else if (typeof first === 'string' && PULLQUOTE_MARKER_PREFIX.test(first)) {
    isPullquote = true;
    const cleaned = first.replace(PULLQUOTE_MARKER_PREFIX, '');
    if (cleaned) {
      remaining[0] = cleaned;
    } else {
      remaining.shift();
    }
  }

  if (!isPullquote) {
    return { isPullquote: false, content: nodes, author: '' };
  }

  let author = '';
  if (remaining.length > 1) {
    const lastText = extractPlainText(remaining[remaining.length - 1]).trim();
    const authorMatch = lastText.match(AUTHOR_PARAGRAPH_PATTERN);
    if (authorMatch && authorMatch[1].trim()) {
      author = authorMatch[1].trim();
      remaining.pop();
    }
  }

  if (remaining.length === 0) {
    return { isPullquote: false, content: nodes, author: '' };
  }

  return {
    isPullquote: true,
    content: remaining,
    author,
  };
}
