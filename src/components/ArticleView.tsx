import { MouseEvent, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ArticleItem, ArticleSection, RouteId } from '../types';

interface ArticleViewProps {
  section?: ArticleSection;
  singleArticle?: ArticleItem & { subtitle?: string };
  initialArticleId?: string;
  onNavigate: (route: RouteId, articleId?: string) => void;
}

const KNOWN_ROUTES: RouteId[] = [
  'vertimai',
  'budizmas',
  'tipitaka',
  'mokymas',
  'praktika',
  'zodinelis',
  'nuorodos',
  'prisidekite',
  'pradzia',
  'paieska',
];

function mapSlugToArticleId(pathname: string): {
  route: RouteId;
  articleId?: string;
} | null {
  const clean = pathname.replace(/^\/+|\/+$/g, '');
  if (!clean) return { route: 'vertimai' };
  const parts = clean.split('/');
  const first = parts[0] as RouteId;
  if (!KNOWN_ROUTES.includes(first)) return null;
  if (parts[1]) {
    // Normalize Lithuanian diacritics in post slugs from old HTML links
    const normalized = parts[1]
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase();
    if (normalized.includes('ariyasacca')) {
      return { route: first, articleId: 'post-ariyasacca' };
    }
    if (normalized.includes('sangiti') || normalized.includes('susirinkimu')) {
      return { route: first, articleId: 'post-sangiti-istorija' };
    }
    if (normalized.includes('pali-abecele')) {
      return { route: first, articleId: 'post-pali-abecele' };
    }
    if (normalized.includes('panasus')) {
      return { route: first, articleId: 'post-panasus-zodziai' };
    }
    if (normalized.includes('placiau')) {
      return { route: first, articleId: 'post-placiau-apie-pali' };
    }
    return { route: first, articleId: normalized };
  }
  return { route: first };
}

export function ArticleView({
  section,
  singleArticle,
  initialArticleId,
  onNavigate,
}: ArticleViewProps) {
  const articles = section ? section.articles : singleArticle ? [singleArticle] : [];
  const [selectedId, setSelectedId] = useState<string>(
    initialArticleId || articles[0]?.id || ''
  );
  const [bannerError, setBannerError] = useState(false);

  useEffect(() => {
    setBannerError(false);
    if (
      initialArticleId &&
      articles.some((a) => a.id === initialArticleId)
    ) {
      setSelectedId(initialArticleId);
    } else if (articles[0]) {
      setSelectedId(articles[0].id);
    }
  }, [section?.slug, singleArticle?.id, initialArticleId]);

  const currentIdx = Math.max(
    0,
    articles.findIndex((a) => a.id === selectedId)
  );
  const currentArticle = articles[currentIdx] || articles[0];
  if (!currentArticle) return null;

  const title = section ? section.title : currentArticle.title;
  const subtitle = section ? section.subtitle : singleArticle?.subtitle;
  const heroImg = section?.heroImage || currentArticle.image || null;
  const hasMultiple = articles.length > 1;

  const handleProseClick = (e: MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href) return;

    if (
      anchor.dataset.internalLink === 'true' ||
      href.startsWith('/') ||
      href.startsWith('https://theravada.lt') ||
      href.startsWith('http://theravada.lt')
    ) {
      try {
        const url = new URL(href, window.location.origin);
        const mapped = mapSlugToArticleId(url.pathname);
        if (mapped) {
          e.preventDefault();
          onNavigate(mapped.route, mapped.articleId);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } catch {
        // Let browser handle invalid URLs normally
      }
    } else if (href.startsWith('http')) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }
  };

  const selectArticle = (id: string) => {
    setSelectedId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-14">
      {/* Section Header */}
      <header className="border-b border-[var(--edge)] bg-[var(--rose)]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 py-7 sm:px-6 sm:py-10 lg:grid-cols-[1.5fr_1fr] lg:gap-10">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('vertimai')}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--wine)] hover:underline underline-offset-4 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Visi vertimai</span>
            </button>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2.5 max-w-2xl font-reading text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                {subtitle}
              </p>
            )}
          </div>

          {heroImg && !bannerError && (
            <div className="overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)] aspect-[16/9] lg:aspect-[16/10]">
              <img
                src={heroImg}
                alt={title}
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>
      </header>

      {/* Reading Layout */}
      <div
        className={`mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10 ${
          hasMultiple
            ? 'grid grid-cols-1 gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12'
            : ''
        }`}
      >
        {/* Multi-article Navigation: Mobile horizontal scroll tabs + Desktop sticky TOC */}
        {hasMultiple && (
          <>
            <div className="-mx-4 overflow-x-auto px-4 pb-2 lg:hidden">
              <div
                role="tablist"
                aria-label="Skyriaus straipsniai"
                className="inline-flex gap-2"
              >
                {articles.map((art, i) => {
                  const active = art.id === currentArticle.id;
                  return (
                    <button
                      key={art.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => selectArticle(art.id)}
                      className={`min-h-[44px] whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--wine)] bg-[var(--paper)] font-semibold text-[var(--wine)] shadow-xs'
                          : 'border-[var(--edge)] bg-[var(--rose-soft)] text-[var(--ink)] hover:bg-[var(--paper)]'
                      }`}
                    >
                      <span className="mr-1.5 tabular-nums text-xs opacity-70">
                        {String(i + 1).padStart(2, '0')}.
                      </span>
                      {art.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-6 rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-4">
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Skyriaus straipsniai ({articles.length})
                </div>
                <nav aria-label="Straipsnių sąrašas" className="space-y-1">
                  {articles.map((art, i) => {
                    const active = art.id === currentArticle.id;
                    return (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => selectArticle(art.id)}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm leading-snug transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--rose)] font-semibold text-[var(--wine)]'
                            : 'text-[var(--ink)] hover:bg-[var(--rose-soft)]'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0 text-xs tabular-nums text-[var(--muted)]">
                          {String(i + 1).padStart(2, '0')}.
                        </span>
                        <span>{art.title}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>
          </>
        )}

        {/* Active Article Prose */}
        <article
          className={`min-w-0 ${hasMultiple ? 'max-w-[68ch]' : 'mx-auto max-w-[68ch]'}`}
        >
          {hasMultiple && (
            <div className="mb-6 border-b border-[var(--edge)] pb-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--wine)] tabular-nums">
                {String(currentIdx + 1).padStart(2, '0')} /{' '}
                {String(articles.length).padStart(2, '0')}
              </div>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
                {currentArticle.title}
              </h2>
            </div>
          )}

          <div
            onClick={handleProseClick}
            className="article-prose"
            dangerouslySetInnerHTML={{ __html: currentArticle.contentHtml }}
          />

          {/* Prev / Next Essay Pagination */}
          {hasMultiple && (
            <nav
              aria-label="Kitas ir ankstesnis straipsnis"
              className="mt-12 grid grid-cols-1 gap-3 border-t border-[var(--edge)] pt-6 sm:grid-cols-2"
            >
              {currentIdx > 0 ? (
                <button
                  type="button"
                  onClick={() => selectArticle(articles[currentIdx - 1].id)}
                  className="flex min-h-[60px] flex-col items-start justify-center rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-4 text-left transition-colors hover:border-[var(--wine)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted)]">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Ankstesnis
                  </span>
                  <span className="mt-1 font-semibold text-[var(--ink)] line-clamp-1">
                    {articles[currentIdx - 1].title}
                  </span>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              {currentIdx < articles.length - 1 && (
                <button
                  type="button"
                  onClick={() => selectArticle(articles[currentIdx + 1].id)}
                  className="flex min-h-[60px] flex-col items-end justify-center rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-4 text-right transition-colors hover:border-[var(--wine)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted)]">
                    Kitas straipsnis
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 font-semibold text-[var(--ink)] line-clamp-1">
                    {articles[currentIdx + 1].title}
                  </span>
                </button>
              )}
            </nav>
          )}
        </article>
      </div>
    </div>
  );
}
