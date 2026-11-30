import { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { GlossaryEntry, RouteId } from '../types';
import { foldDiacritics } from '../utils/search';

interface GlossaryViewProps {
  title: string;
  image: string | null;
  entries: GlossaryEntry[];
  onNavigate: (route: RouteId) => void;
}

export function GlossaryView({
  title,
  image,
  entries,
  onNavigate,
}: GlossaryViewProps) {
  const [query, setQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [imgError, setImgError] = useState(false);

  const letters = useMemo(() => {
    const set = new Set<string>();
    for (const e of entries) {
      const ch = foldDiacritics(e.term.charAt(0)).toUpperCase();
      if (ch) set.add(ch);
    }
    return Array.from(set).sort();
  }, [entries]);

  const filtered = useMemo(() => {
    const q = foldDiacritics(query.trim());
    return entries.filter((entry) => {
      const first = foldDiacritics(entry.term.charAt(0)).toUpperCase();
      if (selectedLetter !== 'ALL' && first !== selectedLetter) return false;
      if (!q) return true;
      return foldDiacritics(entry.plainText).includes(q);
    });
  }, [entries, query, selectedLetter]);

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
              {title}
            </h1>
            <p className="mt-2.5 max-w-xl font-reading text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Pagrindiniai Pāḷi kanono ir Theravados budizmo terminai su
              paaiškinimais lietuvių kalba.
            </p>
          </div>

          {image && !imgError && (
            <div className="overflow-hidden rounded-2xl border border-[var(--edge)] bg-[var(--paper)] aspect-[16/9] lg:aspect-[16/10]">
              <img
                src={image}
                alt="Senovinis budistinis įrašas akmenyje"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        {/* Search & Alphabet Filter Bar */}
        <div className="flex flex-col gap-4 border-b border-[var(--edge)] pb-6 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ieškoti termino..."
              aria-label="Ieškoti žodynėlio termino"
              className="h-11 w-full rounded-xl border border-[var(--edge)] bg-[var(--paper)] pl-10 pr-10 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--wine)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Išvalyti paiešką"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-1.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--rose)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filtruoti pagal raidę"
            className="flex flex-wrap items-center gap-1"
          >
            <button
              type="button"
              onClick={() => setSelectedLetter('ALL')}
              className={`min-h-[38px] rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedLetter === 'ALL'
                  ? 'bg-[var(--wine)] text-[#fdfbfc] dark:text-[#161113]'
                  : 'border border-[var(--edge)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--wine)]'
              }`}
            >
              Visi ({entries.length})
            </button>
            {letters.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedLetter(letter)}
                className={`min-h-[38px] min-w-[36px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedLetter === letter
                    ? 'bg-[var(--wine)] text-[#fdfbfc] dark:text-[#161113]'
                    : 'border border-[var(--edge)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--wine)]'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>

        {/* Entries Grid */}
        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-8 text-center text-sm text-[var(--muted)]">
            Pagal pasirinktus kriterijus terminų nerasta.
          </div>
        ) : (
          <dl className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((entry) => (
              <div
                key={entry.term}
                className="rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-5"
              >
                <dt className="font-display text-xl font-semibold text-[var(--wine)]">
                  {entry.term}
                </dt>
                <dd
                  className="mt-2 font-reading text-[0.97rem] leading-relaxed text-[var(--ink)]"
                  dangerouslySetInnerHTML={{ __html: entry.definitionHtml }}
                />
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
