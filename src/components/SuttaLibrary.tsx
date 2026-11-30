import { FormEvent, useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import suttasDataRaw from '../data/suttas.json';
import { RouteId, SuttaLibraryData } from '../types';
import {
  foldDiacritics,
  matchesSuttaSearch,
  normalizeSuttaQuery,
} from '../utils/search';
import { SuttaRow } from './SuttaRow';

const suttasData = suttasDataRaw as SuttaLibraryData;

type IndexView = 'naujausi' | 'rinkiniai' | 'temos';

interface SuttaLibraryProps {
  onNavigate: (route: RouteId) => void;
}

export function SuttaLibrary({ onNavigate }: SuttaLibraryProps) {
  const [activeView, setActiveView] = useState<IndexView>('naujausi');
  const [query, setQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    DN: true,
  });
  const [openTopics, setOpenTopics] = useState<Record<string, boolean>>({});
  const [heroImgError, setHeroImgError] = useState(false);

  const normalizedQuery = useMemo(() => normalizeSuttaQuery(query), [query]);
  const isSearching = normalizedQuery.length > 0;

  const indexedSuttas = useMemo(
    () =>
      suttasData.allSuttas.map((sutta) => ({
        sutta,
        searchable: foldDiacritics(
          `${sutta.code} ${sutta.code.replace(/\s+/g, '')} ${sutta.title} ${sutta.topics.join(' ')}`
        ),
      })),
    []
  );

  const searchMatches = useMemo(() => {
    if (!isSearching) return [];
    return indexedSuttas
      .filter(({ searchable }) => matchesSuttaSearch(searchable, normalizedQuery))
      .map(({ sutta }) => sutta);
  }, [indexedSuttas, isSearching, normalizedQuery]);

  const filteredTopics = useMemo(() => {
    const folded = foldDiacritics(topicFilter.trim());
    if (!folded) return suttasData.topics;
    return suttasData.topics.filter((t) =>
      foldDiacritics(t.title).includes(folded)
    );
  }, [topicFilter]);

  const toggleGroup = (code: string) => {
    setOpenGroups((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const toggleTopic = (id: string) => {
    setOpenTopics((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleJumpToCollection = (code: string) => {
    setQuery('');
    setActiveView('rinkiniai');
    setOpenGroups((prev) => ({ ...prev, [code]: true }));
    requestAnimationFrame(() => {
      document
        .getElementById(`collection-${code}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleJumpToTopic = (topicTitle: string) => {
    const match = suttasData.topics.find((t) => t.title === topicTitle);
    if (!match) return;
    setQuery('');
    setTopicFilter('');
    setActiveView('temos');
    setOpenTopics((prev) => ({ ...prev, [match.id]: true }));
    requestAnimationFrame(() => {
      document
        .getElementById(match.id)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSearching) {
      document
        .getElementById('library-results')
        ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const expandAllCollections = () => {
    const next: Record<string, boolean> = {};
    for (const c of suttasData.collections) {
      next[c.code] = true;
      for (const sg of c.subgroups) next[sg.code] = true;
    }
    setOpenGroups(next);
  };

  const collapseAllCollections = () => {
    setOpenGroups({});
  };

  return (
    <>
      {/* Editorial Hero */}
      <section
        className="border-b border-[var(--edge)] bg-[var(--rose)]"
        aria-labelledby="library-title"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-[1.4fr_1fr] lg:gap-12 lg:py-12">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--wine)]">
              Pāḷi kanonas lietuvių kalba ·{' '}
              <span className="tabular-nums">{suttasData.totalCount}</span>{' '}
              vertimų
            </p>
            <h1
              id="library-title"
              className="mt-2 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[3.65rem] lg:leading-[1.06]"
            >
              Suttos lietuviškai
            </h1>
            <p className="mt-3 max-w-xl font-reading text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Pāḷi kanono tekstų vertimai į lietuvių kalbą. Raskite suttą pagal
              pavadinimą, numerį ar temą ir skaitykite jos vertimą „SuttaCentral“.
            </p>

            {/* Instant Sutta Search */}
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="mt-5 flex max-w-lg flex-col gap-2 sm:flex-row"
            >
              <label className="sr-only" htmlFor="sutta-query">
                Ieškoti vertimų pagal pavadinimą ar numerį
              </label>
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                  aria-hidden="true"
                />
                <input
                  id="sutta-query"
                  name="q"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ieškoti pagal pavadinimą ar numerį (pvz. MN 10)"
                  autoComplete="off"
                  className="h-11 w-full rounded-xl border border-[var(--edge)] bg-[var(--paper)] pl-10 pr-10 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--wine)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Išvalyti paiešką"
                    onClick={() => setQuery('')}
                    className="absolute top-1/2 right-1.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--rose)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="h-11 shrink-0 rounded-xl bg-[var(--wine)] px-5 text-sm font-semibold text-[#fdfbfc] dark:text-[#161113] transition-colors hover:bg-[var(--wine-hover)] cursor-pointer whitespace-nowrap"
              >
                Ieškoti
              </button>
            </form>

            {/* Quick Collection Jump Strip */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="mr-1 text-[var(--muted)]">Rinkiniai:</span>
              {suttasData.collections.map((col) => (
                <button
                  key={col.code}
                  type="button"
                  onClick={() => handleJumpToCollection(col.code)}
                  className="min-h-[36px] rounded-lg border border-[var(--edge)] bg-[var(--paper)] px-2.5 py-1 font-semibold tabular-nums text-[var(--ink)] transition-colors hover:border-[var(--wine)] hover:text-[var(--wine)] cursor-pointer"
                >
                  {col.code}
                </button>
              ))}
            </div>
          </div>

          {/* Hero Photography - visible and responsive across all screen sizes */}
          <div className="relative overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)] aspect-[16/9] sm:aspect-[21/9] lg:aspect-auto lg:min-h-[17rem]">
            {!heroImgError ? (
              <img
                src="/images/headers/home-buddha4816.jpg"
                alt="Budos skulptūra švelnioje šviesoje"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="h-full w-full object-cover object-[50%_42%]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--rose)] to-[var(--paper)] p-6 text-center">
                <span className="font-display text-2xl text-[var(--wine)]">
                  Theravada.lt
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Library Area */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10">
        {/* Mobile / Tablet Segmented View Bar */}
        <div className="flex flex-col gap-3 lg:hidden">
          <div
            role="tablist"
            aria-label="Vertimų rodinys"
            className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--edge)] bg-[var(--rose)] p-1"
          >
            {(
              [
                { id: 'naujausi', label: 'Naujausi' },
                { id: 'rinkiniai', label: 'Rinkiniai' },
                { id: 'temos', label: 'Temos' },
              ] as { id: IndexView; label: string }[]
            ).map((tab) => {
              const selected = !isSearching && activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setQuery('');
                    setActiveView(tab.id);
                  }}
                  className={`min-h-[44px] rounded-lg px-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[var(--paper)] font-semibold text-[var(--wine)] shadow-xs'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Editorial Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-6">
            <nav aria-label="Vertimų indeksas" className="space-y-1">
              {(
                [
                  {
                    id: 'naujausi',
                    label: 'Naujausi vertimai',
                    count: suttasData.latest.length,
                  },
                  {
                    id: 'rinkiniai',
                    label: 'Pagal rinkinius',
                    count: suttasData.collections.length,
                  },
                  {
                    id: 'temos',
                    label: 'Pagal temas',
                    count: suttasData.topics.length,
                  },
                ] as { id: IndexView; label: string; count: number }[]
              ).map((item) => {
                const selected = !isSearching && activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveView(item.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[var(--paper)] font-semibold text-[var(--wine)] border border-[var(--edge)]'
                        : 'text-[var(--ink)] hover:bg-[var(--rose)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-xs tabular-nums text-[var(--muted)]">
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-[var(--edge)] pt-5">
              <div className="rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--wine)]">
                  Skaitiniams
                </div>
                <div className="mt-1 font-display text-xl font-semibold text-[var(--ink)]">
                  Senolių mokymas
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                  Naujausios Theravados budizmo knygos lietuvių kalba ir įvadas
                  į kanoną.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('pradzia')}
                  className="mt-3 inline-flex items-center text-xs font-semibold text-[var(--wine)] hover:underline underline-offset-4 cursor-pointer"
                >
                  Skaityti įvadą →
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Sutta Index Content */}
        <div className="min-w-0" id="library-results">
          {isSearching ? (
            <section aria-live="polite">
              <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
                  Paieškos rezultatai
                </h2>
                <div className="flex items-center gap-3 text-sm">
                  <span className="tabular-nums text-[var(--muted)]">
                    Rasta: {searchMatches.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="font-medium text-[var(--wine)] hover:underline cursor-pointer"
                  >
                    Išvalyti
                  </button>
                </div>
              </header>

              {searchMatches.length === 0 ? (
                <div className="rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-8 text-center">
                  <p className="font-reading text-base text-[var(--ink)]">
                    Vertimų pagal užklausą „{query}“ nerasta.
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--muted)]">
                    Pabandykite įvesti kitą pavadinimą, temą arba suttos numerį
                    (pvz. DN 2, MN 10, SN 56.11).
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="mt-4 inline-flex min-h-[44px] items-center rounded-xl border border-[var(--edge)] bg-[var(--rose)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--wine)] cursor-pointer"
                  >
                    Grįžti į visus vertimus
                  </button>
                </div>
              ) : (
                <ul className="overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)]/60">
                  {searchMatches.map((sutta) => (
                    <SuttaRow
                      key={`${sutta.code}-${sutta.url}`}
                      sutta={sutta}
                      onTopicClick={handleJumpToTopic}
                    />
                  ))}
                </ul>
              )}
            </section>
          ) : activeView === 'naujausi' ? (
            <section aria-labelledby="heading-naujausi">
              <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="heading-naujausi"
                  className="font-display text-2xl font-semibold text-[var(--ink)] sm:text-3xl"
                >
                  Naujausi vertimai
                </h2>
                <span className="text-sm tabular-nums text-[var(--muted)]">
                  {suttasData.totalCount} vertimų bibliotekoje
                </span>
              </header>

              <ul className="overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)]/60">
                {suttasData.latest.map((sutta) => (
                  <SuttaRow
                    key={`${sutta.code}-${sutta.url}`}
                    sutta={sutta}
                    onTopicClick={handleJumpToTopic}
                  />
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-4 sm:p-5">
                <div>
                  <div className="text-sm font-semibold text-[var(--ink)]">
                    Ieškote visų {suttasData.totalCount} suttų?
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--muted)]">
                    Peržiūrėkite tekstus pagal Tipiṭakos rinkinius arba pagal 53
                    temas.
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveView('rinkiniai')}
                    className="min-h-[40px] rounded-xl bg-[var(--wine)] px-4 text-xs font-semibold text-[#fdfbfc] dark:text-[#161113] hover:bg-[var(--wine-hover)] cursor-pointer"
                  >
                    Pagal rinkinius
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('temos')}
                    className="min-h-[40px] rounded-xl border border-[var(--edge)] bg-[var(--rose)] px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--wine)] cursor-pointer"
                  >
                    Pagal temas
                  </button>
                </div>
              </div>
            </section>
          ) : activeView === 'rinkiniai' ? (
            <section aria-labelledby="heading-rinkiniai">
              <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="heading-rinkiniai"
                  className="font-display text-2xl font-semibold text-[var(--ink)] sm:text-3xl"
                >
                  Pagal rinkinius
                </h2>
                <div className="flex items-center gap-3 text-xs font-medium">
                  <button
                    type="button"
                    onClick={expandAllCollections}
                    className="text-[var(--wine)] hover:underline cursor-pointer"
                  >
                    Išskleisti visus
                  </button>
                  <span aria-hidden="true" className="text-[var(--muted)]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={collapseAllCollections}
                    className="text-[var(--muted)] hover:text-[var(--ink)] hover:underline cursor-pointer"
                  >
                    Suskleisti
                  </button>
                </div>
              </header>

              <div className="space-y-3">
                {suttasData.collections.map((col) => {
                  const isOpen = !!openGroups[col.code];
                  const totalInCol =
                    col.items.length +
                    col.subgroups.reduce((acc, sg) => acc + sg.items.length, 0);
                  return (
                    <div
                      key={col.code}
                      id={`collection-${col.code}`}
                      className="overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)]"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleGroup(col.code)}
                        className="flex min-h-[58px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--rose-soft)] cursor-pointer"
                      >
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[var(--wine)] transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : '-rotate-90'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-[var(--ink)]">
                            {col.title}
                          </div>
                          <div
                            lang="pi"
                            className="text-xs text-[var(--muted)]"
                          >
                            {col.paliTitle}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="text-xs tabular-nums text-[var(--muted)]">
                            {totalInCol}
                          </span>
                          <span className="font-sans text-sm font-bold text-[var(--wine)]">
                            {col.code}
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="border-t border-[var(--edge)]">
                          {col.items.length > 0 && (
                            <ul>
                              {col.items.map((sutta) => (
                                <SuttaRow
                                  key={`${sutta.code}-${sutta.url}`}
                                  sutta={sutta}
                                  onTopicClick={handleJumpToTopic}
                                />
                              ))}
                            </ul>
                          )}

                          {col.subgroups.length > 0 && (
                            <div className="space-y-2.5 bg-[var(--canvas)]/60 p-3 sm:p-4">
                              {col.subgroups.map((sg) => {
                                const sgOpen = !!openGroups[sg.code];
                                return (
                                  <div
                                    key={sg.code}
                                    className="overflow-hidden rounded-xl border border-[var(--edge)] bg-[var(--paper)]"
                                  >
                                    <button
                                      type="button"
                                      aria-expanded={sgOpen}
                                      onClick={() => toggleGroup(sg.code)}
                                      className="flex min-h-[52px] w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[var(--rose-soft)] cursor-pointer"
                                    >
                                      <ChevronDown
                                        className={`h-4 w-4 shrink-0 text-[var(--wine)] transition-transform duration-150 ${
                                          sgOpen ? 'rotate-180' : '-rotate-90'
                                        }`}
                                      />
                                      <div className="min-w-0 flex-1">
                                        <div className="text-sm font-semibold text-[var(--ink)]">
                                          {sg.title}
                                        </div>
                                        <div
                                          lang="pi"
                                          className="text-xs text-[var(--muted)]"
                                        >
                                          {sg.paliTitle}
                                        </div>
                                      </div>
                                      <div className="flex shrink-0 items-center gap-2">
                                        <span className="text-xs tabular-nums text-[var(--muted)]">
                                          {sg.items.length}
                                        </span>
                                        <span className="text-xs font-bold text-[var(--wine)]">
                                          {sg.code}
                                        </span>
                                      </div>
                                    </button>
                                    {sgOpen && (
                                      <ul className="border-t border-[var(--edge)]">
                                        {sg.items.map((sutta) => (
                                          <SuttaRow
                                            key={`${sutta.code}-${sutta.url}`}
                                            sutta={sutta}
                                            onTopicClick={handleJumpToTopic}
                                          />
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <section aria-labelledby="heading-temos">
              <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-baseline gap-3">
                  <h2
                    id="heading-temos"
                    className="font-display text-2xl font-semibold text-[var(--ink)] sm:text-3xl"
                  >
                    Pagal temas
                  </h2>
                  <span className="text-xs tabular-nums text-[var(--muted)]">
                    {filteredTopics.length} temų
                  </span>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={topicFilter}
                    onChange={(e) => setTopicFilter(e.target.value)}
                    placeholder="Filtruoti temas..."
                    aria-label="Filtruoti temas"
                    className="h-10 w-full rounded-xl border border-[var(--edge)] bg-[var(--paper)] pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--wine)] focus:outline-none"
                  />
                </div>
              </header>

              {filteredTopics.length === 0 ? (
                <div className="rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-6 text-center text-sm text-[var(--muted)]">
                  Temų pagal „{topicFilter}“ nerasta.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredTopics.map((topic) => {
                    const isOpen = !!openTopics[topic.id];
                    return (
                      <div
                        key={topic.id}
                        id={topic.id}
                        className="overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)]"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleTopic(topic.id)}
                          className="flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--rose-soft)] cursor-pointer"
                        >
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[var(--wine)] transition-transform duration-150 ${
                              isOpen ? 'rotate-180' : '-rotate-90'
                            }`}
                          />
                          <span className="min-w-0 flex-1 font-medium text-[var(--ink)]">
                            {topic.title}
                          </span>
                          <span className="shrink-0 text-xs tabular-nums text-[var(--muted)]">
                            {topic.items.length}
                          </span>
                        </button>
                        {isOpen && (
                          <ul className="border-t border-[var(--edge)]">
                            {topic.items.map((sutta) => (
                              <SuttaRow
                                key={`${topic.id}-${sutta.code}-${sutta.url}`}
                                sutta={sutta}
                              />
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
