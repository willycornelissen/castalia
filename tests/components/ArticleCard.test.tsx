import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ArticleCard } from '@/components/reader/ArticleCard';
import type { Post } from '@/types/post';

const mockPost: Post = {
  slug: 'arquitetura-distribuida',
  title: 'Arquitetura Distribuída sem Servidores',
  content_markdown: 'Texto completo',
  excerpt: 'Um ensaio sobre sistemas estáticos conectados ao Firebase.',
  feature_image: 'https://cdn.test/hero.webp',
  status: 'published',
  tags: ['tecnologia', 'editorial'],
  reading_time: 4,
  published_at: new Date(2026, 10, 14),
  created_at: new Date(2026, 10, 14),
  updated_at: new Date(2026, 10, 14),
};

describe('ArticleCard', () => {
  it('renders big lead story variant with image, excerpt, body, and tags', () => {
    render(
      <MemoryRouter>
        <ArticleCard post={mockPost} variant="big" />
      </MemoryRouter>
    );

    expect(screen.getByText(mockPost.title)).toBeInTheDocument();
    expect(screen.getByText(mockPost.excerpt)).toBeInTheDocument();
    expect(screen.getByText(mockPost.content_markdown)).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('src', mockPost.feature_image);
    expect(screen.getByText(/4 min/i)).toBeInTheDocument();
  });

  it('renders horizontal variant with lazy-loaded thumbnail', () => {
    render(
      <MemoryRouter>
        <ArticleCard post={mockPost} variant="horizontal" />
      </MemoryRouter>
    );

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(screen.getByText(mockPost.title)).toBeInTheDocument();
    expect(screen.queryByText(mockPost.content_markdown)).not.toBeInTheDocument();
  });

  it('renders compact small variant without requiring feature image', () => {
    render(
      <MemoryRouter>
        <ArticleCard post={{ ...mockPost, feature_image: '' }} variant="small" />
      </MemoryRouter>
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText(mockPost.title)).toBeInTheDocument();
    expect(screen.queryByText(mockPost.content_markdown)).not.toBeInTheDocument();
  });

  it('renders all tags when a post belongs to many tags/sections', () => {
    const multiTagPost: Post = {
      ...mockPost,
      tags: ['editorial', 'tecnologia', 'cronicas', 'ensaios'],
    };

    render(
      <MemoryRouter>
        <ArticleCard post={multiTagPost} variant="horizontal" />
      </MemoryRouter>
    );

    for (const tag of multiTagPost.tags) {
      expect(screen.getByRole('link', { name: tag })).toHaveAttribute('href', `/tag/${tag}`);
    }
  });

  it('renders epigraph and author across big, horizontal, and small cards before or under summary', () => {
    const postWithEpigraph: Post = {
      ...mockPost,
      epigraph: 'O essencial é invisível aos olhos.',
      epigraph_author: 'Antoine de Saint-Exupéry',
    };

    const { container, rerender } = render(
      <MemoryRouter>
        <ArticleCard post={postWithEpigraph} variant="big" />
      </MemoryRouter>
    );

    const epigraphEl = screen.getByText('O essencial é invisível aos olhos.');
    const bodyEl = screen.getByText(postWithEpigraph.content_markdown);
    expect(epigraphEl).toBeInTheDocument();
    expect(screen.getByText(/Antoine de Saint-Exupéry/)).toBeInTheDocument();
    expect(
      epigraphEl.compareDocumentPosition(bodyEl) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    rerender(
      <MemoryRouter>
        <ArticleCard post={postWithEpigraph} variant="horizontal" />
      </MemoryRouter>
    );
    expect(container.querySelector('.newspaper-epigraph-compact')).not.toBeNull();
    expect(screen.getByText('O essencial é invisível aos olhos.')).toBeInTheDocument();
    expect(screen.getByText(/Antoine de Saint-Exupéry/)).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <ArticleCard post={postWithEpigraph} variant="small" />
      </MemoryRouter>
    );
    expect(container.querySelector('.newspaper-epigraph-compact')).not.toBeNull();
    expect(screen.getByText('O essencial é invisível aos olhos.')).toBeInTheDocument();
    expect(screen.getByText(/Antoine de Saint-Exupéry/)).toBeInTheDocument();
  });

  it('does not render epigraph block when epigraph is whitespace-only even if author is set', () => {
    const orphanAuthorPost: Post = {
      ...mockPost,
      epigraph: '   ',
      epigraph_author: 'Autor Órfão',
    };

    const { container, rerender } = render(
      <MemoryRouter>
        <ArticleCard post={orphanAuthorPost} variant="big" />
      </MemoryRouter>
    );

    expect(container.querySelector('.newspaper-epigraph')).toBeNull();
    expect(screen.queryByText(/Autor Órfão/)).not.toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <ArticleCard post={orphanAuthorPost} variant="horizontal" />
      </MemoryRouter>
    );
    expect(container.querySelector('.newspaper-epigraph-compact')).toBeNull();

    rerender(
      <MemoryRouter>
        <ArticleCard post={orphanAuthorPost} variant="small" />
      </MemoryRouter>
    );
    expect(container.querySelector('.newspaper-epigraph-compact')).toBeNull();
  });

  it('renders epigraph without figcaption when epigraph_author is omitted', () => {
    const epigraphOnlyPost: Post = {
      ...mockPost,
      epigraph: 'Apenas uma frase inicial.',
      epigraph_author: '',
    };

    const { container } = render(
      <MemoryRouter>
        <ArticleCard post={epigraphOnlyPost} variant="horizontal" />
      </MemoryRouter>
    );

    expect(container.querySelector('.newspaper-epigraph-compact')).toHaveTextContent(
      'Apenas uma frase inicial.'
    );
    expect(container.querySelector('figcaption')).toBeNull();
  });
});
