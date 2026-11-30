import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import articlesDataRaw from '../data/articles.json';
import suttasDataRaw from '../data/suttas.json';
import { ArticlesData, RouteId, SuttaLibraryData } from '../types';
import {
  foldDiacritics,
  matchesSuttaSearch,
  normalizeSuttaQuery,
  stripHtml,
} from '../utils/search';
import { SuttaRow } from './SuttaRow';

const suttasData = suttasDataRaw as SuttaLibraryData;
const articlesData = articlesDataRaw as ArticlesData;

type SearchFilter = 'all' | 'suttas' | 'articles' | 'glossary';

interface SiteSearchViewProps {
  onNavigate: (route: RouteId, articleId?: string) => void;
}

export function SiteSearchView({ onNavigate }: SiteSearchViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');
  const [imgError, setImgError] = useState(false);

  const normalized = useMemo(() => normalizeSuttaQuery(query), [query]);
  const foldedRaw = useMemo(() => foldDiacritics(query.trim()), [query]);
  const hasQuery = foldedRaw.length > 0;

  const flatArticles = useMemo(() => {
    const out: {
      sectionSlug: RouteId;
      sectionTitle: string;
      id: string;
      title: string;
      excerpt: string;
      searchable: string;
    }[] = [];

    for (const sec of articlesData.sections) {
      for (const art of sec.articles) {
        const plain = stripHtml(art.contentHtml);
        out.push({
          sectionSlug: sec.slug,
          sectionTitle: sec.title,
          id: art.id,
          title: art.title,
          excerpt: plain.slice(0, 180) + (plain.length > 180 ? '…' : ''),
          searchable: foldDiacritics(`${sec.title} ${art.title} ${plain}`),
        });
      }
    }

    const pPlain = stripHtml(articlesData.prisidekite.contentHtml);
    out.push({
      sectionSlug: 'prisidekite',
      sectionTitle: 'Prisidėkite',
      id: articlesData.prisidekite.id,
      title: articlesData.prisidekite.title,
      excerpt: pPlain.slice(0, 180) + (pPlain.length > 180 ? '…' : ''),
      searchable: foldDiacritics(`${articlesData.prisidekite.title} ${pPlain}`),
    });

    return out;
  }, []);

  const suttaResults = useMemo(() => {
    if (!hasQuery) return [];
    return suttasData.allSuttas.filter((s) =>
      matchesSuttaSearch(
        foldDiacritics(
          `${s.code} ${s.code.replace(/\s+/g, '')} ${s.title} ${s.topics.join(' ')}`
        ),
        normalized
      )
    );
  }, [hasQuery, normalized]);

  const articleResults = useMemo(() => {
    if (!hasQuery) return [];
    const words = foldedRaw.split(/\s+/).filter(Boolean);
    return flatArticles.filter((a) =>
      words.every((w) => a.searchable.includes(w))
    );
  }, [flatArticles, foldedRaw, hasQuery]);

  const glossaryResults = useMemo(() => {
    if (!hasQuery) return [];
    const words = foldedRaw.split(/\s+/).filter(Boolean);
    return articlesData.zodinelis.entries.filter((e) => {
      const folded = foldDiacritics(e.plainText);
      return words.every((w) => folded.includes(w));
    });
  }, [foldedRaw, hasQuery]);

  const totalResults =
    suttaResults.length + articleResults.length + glossaryResults.length;

  return (
    <div className="pb-14">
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
              Paieška svetainėje
            </h1>
            <p className="mt-2.5 max-w-xl font-reading text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Ieškokite tarp visų{' '}
              <span className="tabular-nums">{suttasData.totalCount}</span>{' '}
              suttų vertimų, straipsnių apie Theravados budizmą ir Pāḷi
              žodynėlio terminų.
            </p>
          </div>

          {!imgError && (
            <div className="overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)] aspect-[16/9] lg:aspect-[16/10]">
              <img
                src="/images/Parabaik.jpg"
                alt="Tradicinis rankraštis Parabaik"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Įveskite suttos pavadinimą, numerį (pvz. SN 56.11) arba temą..."
            aria-label="Paieška visoje svetainėje"
            autoFocus
            className="h-12 w-full rounded-2xl border border-[var(--edge)] bg-[var(--paper)] pl-12 pr-12 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--wine)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Išvalyti"
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-[var(--muted)] hover:bg-[var(--rose)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {!hasQuery ? (
          <div className="mt-6 rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-6">
            <div className="text-sm font-semibold text-[var(--ink)]">
              Populiarios užklausos
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                'MN 10',
                'Keturių tiesų',
                'Meditacija',
                'Sąlygotas atsiradimas',
                'Nibbāna',
                'Dhammapada',
                'SN 56.11',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="min-h-[38px] rounded-xl border border-[var(--edge)] bg-[var(--rose-soft)] px-3.5 text-sm text-[var(--ink)] transition-colors hover:border-[var(--wine)] hover:text-[var(--wine)] cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--edge)] pb-4">
              <div
                role="tablist"
                className="flex flex-wrap gap-1.5"
                aria-label="Rezultatų grupės"
              >
                {(
                  [
                    { id: 'all', label: `Visi (${totalResults})` },
                    { id: 'suttas', label: `Suttos (${suttaResults.length})` },
                    {
                      id: 'articles',
                      label: `Straipsniai (${articleResults.length})`,
                    },
                    {
                      id: 'glossary',
                      label: `Žodynėlis (${glossaryResults.length})`,
                    },
                  ] as { id: SearchFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`min-h-[40px] rounded-xl px-3.5 text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                      filter === tab.id
                        ? 'bg-[var(--wine)] text-[#fdfbfc] dark:text-[#161113]'
                        : 'border border-[var(--edge)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--wine)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {totalResults === 0 && (
              <div className="rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-8 text-center text-sm text-[var(--muted)]">
                Pagal užklausą „{query}“ nieko nerasta. Pabandykite trumpesnį ar
                bendresnį žodį.
              </div>
            )}

            {(filter === 'all' || filter === 'articles') &&
              articleResults.length > 0 && (
                <section>
                  <h2 className="mb-3 font-display text-2xl font-semibold text-[var(--ink)]">
                    Straipsniai
                  </h2>
                  <div className="space-y-3">
                    {articleResults.map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => onNavigate(art.sectionSlug, art.id)}
                        className="flex w-full items-start justify-between gap-4 rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-4 text-left transition-colors hover:border-[var(--wine)] cursor-pointer"
                      >
                        <div>
                          <div className="text-xs font-semibold text-[var(--wine)]">
                            {art.sectionTitle}
                          </div>
                          <div className="mt-0.5 font-display text-xl font-semibold text-[var(--ink)]">
                            {art.title}
                          </div>
                          <p className="mt-1 font-reading text-sm text-[var(--muted)]">
                            {art.excerpt}
                          </p>
                        </div>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--muted)]" />
                      </button>
                    ))}
                  </div>
                </section>
              )}

            {(filter === 'all' || filter === 'glossary') &&
              glossaryResults.length > 0 && (
                <section>
                  <h2 className="mb-3 font-display text-2xl font-semibold text-[var(--ink)]">
                    Žodynėlis
                  </h2>
                  <dl className="space-y-2.5">
                    {glossaryResults.map((entry) => (
                      <div
                        key={entry.term}
                        className="rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-4"
                      >
                        <dt className="font-display text-lg font-semibold text-[var(--wine)]">
                          {entry.term}
                        </dt>
                        <dd
                          className="mt-1 font-reading text-sm leading-relaxed text-[var(--ink)]"
                          dangerouslySetInnerHTML={{
                            __html: entry.definitionHtml,
                          }}
                        />
                      </div>
                    ))}
                  </dl>
                </section>
              )}

            {(filter === 'all' || filter === 'suttas') &&
              suttaResults.length > 0 && (
                <section>
                  <h2 className="mb-3 font-display text-2xl font-semibold text-[var(--ink)]">
                    Suttų vertimai
                  </h2>
                  <ul className="overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)]">
                    {suttaResults.map((s) => (
                      <SuttaRow key={`${s.code}-${s.url}`} sutta={s} />
                    ))}
                  </ul>
                </section>
              )}
          </div>
        )}
      </div>
    </div>
  );
}
