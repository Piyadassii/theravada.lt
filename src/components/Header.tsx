import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Menu,
  Moon,
  Search,
  Sun,
  SunMoon,
  X,
} from 'lucide-react';
import { RouteId, ThemePreference } from '../types';
import { TheravadaLogo } from './TheravadaLogo';

interface HeaderProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId, articleId?: string) => void;
  themePreference: ThemePreference;
  onThemeChange: (pref: ThemePreference) => void;
  mobileMenuOpen: boolean;
  onMobileMenuToggle: (open: boolean) => void;
}

const PRIMARY_NAV: { id: RouteId; label: string }[] = [
  { id: 'vertimai', label: 'Vertimai' },
  { id: 'mokymas', label: 'Mokymas' },
  { id: 'tipitaka', label: 'Tipiṭaka ir Pāḷi' },
  { id: 'praktika', label: 'Praktika' },
  { id: 'zodinelis', label: 'Žodynėlis' },
];

const SECONDARY_NAV: { id: RouteId; label: string; description: string }[] = [
  {
    id: 'budizmas',
    label: 'Budizmas',
    description: 'Istorija, esmė ir Theravados tradicija',
  },
  {
    id: 'pradzia',
    label: 'Senolių mokymas',
    description: 'Įžanga ir rekomenduojamos knygos',
  },
  {
    id: 'nuorodos',
    label: 'Nuorodos',
    description: 'Tekstai, įrašai ir meditacijos centrai',
  },
  {
    id: 'prisidekite',
    label: 'Prisidėkite',
    description: 'Pagalba vertimams ir svetainei',
  },
];

const ALL_NAV: { id: RouteId; label: string }[] = [
  { id: 'vertimai', label: 'Vertimai' },
  { id: 'budizmas', label: 'Budizmas' },
  { id: 'tipitaka', label: 'Tipiṭaka ir Pāḷi' },
  { id: 'mokymas', label: 'Mokymas' },
  { id: 'praktika', label: 'Praktika' },
  { id: 'zodinelis', label: 'Žodynėlis' },
  { id: 'nuorodos', label: 'Nuorodos' },
  { id: 'prisidekite', label: 'Prisidėkite' },
  { id: 'pradzia', label: 'Senolių mokymas' },
  { id: 'paieska', label: 'Paieška' },
];

export function Header({
  activeRoute,
  onNavigate,
  themePreference,
  onThemeChange,
  mobileMenuOpen,
  onMobileMenuToggle,
}: HeaderProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        onMobileMenuToggle(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [onMobileMenuToggle]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (route: RouteId) => {
    setMoreOpen(false);
    onMobileMenuToggle(false);
    onNavigate(route);
  };

  const isSecondaryActive = SECONDARY_NAV.some((item) => item.id === activeRoute);

  const cycleTheme = () => {
    const order: ThemePreference[] = ['light', 'dark', 'auto'];
    const idx = order.indexOf(themePreference);
    onThemeChange(order[(idx + 1) % order.length]);
  };

  const themeLabel =
    themePreference === 'light'
      ? 'Diena'
      : themePreference === 'dark'
        ? 'Naktis'
        : 'Auto';

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--paper)] focus:text-[var(--ink)] focus:border focus:border-[var(--edge)] focus:shadow-md"
      >
        Pereiti prie turinio
      </a>

      <header className="relative z-40 border-b border-[var(--edge)] bg-[var(--header-bg)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
          {/* Zone 1: Single-line Brand */}
          <a
            href="#vertimai"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('vertimai');
            }}
            className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-2xl font-semibold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--wine)]"
          >
            <TheravadaLogo className="h-8 w-8 shrink-0" />
            <span>Theravada.lt</span>
          </a>

          {/* Zone 2: Desktop Primary Navigation */}
          <nav
            aria-label="Svetainės skyriai"
            className="hidden lg:flex items-center gap-1 text-sm font-medium"
          >
            {PRIMARY_NAV.map((item) => {
              const active = activeRoute === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-2 transition-colors ${
                    active
                      ? 'bg-[var(--header-selected)] font-semibold text-[var(--wine)]'
                      : 'text-[var(--ink)] hover:bg-[var(--rose)] hover:text-[var(--wine)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-lg px-3 py-2 transition-colors cursor-pointer ${
                  isSecondaryActive || moreOpen
                    ? 'bg-[var(--header-selected)] font-semibold text-[var(--wine)]'
                    : 'text-[var(--ink)] hover:bg-[var(--rose)] hover:text-[var(--wine)]'
                }`}
              >
                <span>Skyriai</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-2 shadow-lg">
                  {SECONDARY_NAV.map((item) => {
                    const active = activeRoute === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleLinkClick(item.id);
                        }}
                        className={`block rounded-xl px-3.5 py-2.5 transition-colors ${
                          active
                            ? 'bg-[var(--rose)] text-[var(--wine)]'
                            : 'text-[var(--ink)] hover:bg-[var(--rose-soft)]'
                        }`}
                      >
                        <div className="text-sm font-semibold">{item.label}</div>
                        <div className="mt-0.5 text-xs text-[var(--muted)]">
                          {item.description}
                        </div>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Primary Action & Theme Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Desktop 3-way theme segmented control */}
            <div
              role="group"
              aria-label="Išvaizda"
              className="hidden sm:inline-flex items-center rounded-xl border border-[var(--edge)] bg-[var(--rose)] p-0.5 text-xs"
            >
              {(
                [
                  { id: 'light', label: 'Diena' },
                  { id: 'dark', label: 'Naktis' },
                  { id: 'auto', label: 'Auto' },
                ] as { id: ThemePreference; label: string }[]
              ).map((opt) => {
                const selected = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onThemeChange(opt.id)}
                    className={`min-h-[34px] whitespace-nowrap shrink-0 rounded-[10px] px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[var(--paper)] text-[var(--ink)] shadow-xs font-semibold border border-[var(--wine)]/40'
                        : 'text-[var(--muted)] hover:text-[var(--ink)] border border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Mobile compact theme toggle */}
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Išvaizda: ${themeLabel}. Pakeisti`}
              title={`Išvaizda: ${themeLabel}`}
              className="inline-flex sm:hidden h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--edge)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--rose)] cursor-pointer"
            >
              {themePreference === 'light' ? (
                <Sun className="h-4 w-4 text-[var(--wine)]" />
              ) : themePreference === 'dark' ? (
                <Moon className="h-4 w-4 text-[var(--wine)]" />
              ) : (
                <SunMoon className="h-4 w-4 text-[var(--wine)]" />
              )}
              <span>{themeLabel}</span>
            </button>

            {/* Desktop primary search CTA */}
            <button
              type="button"
              onClick={() => handleLinkClick('paieska')}
              className={`hidden lg:inline-flex h-10 whitespace-nowrap shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors cursor-pointer ${
                activeRoute === 'paieska'
                  ? 'bg-[var(--ink)] text-[var(--paper)]'
                  : 'bg-[var(--wine)] text-[#fdfbfc] dark:text-[#161113] hover:bg-[var(--wine-hover)]'
              }`}
            >
              <Search className="h-4 w-4" />
              <span>Paieška</span>
            </button>

            {/* Mobile menu trigger */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Uždaryti meniu' : 'Atidaryti meniu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => onMobileMenuToggle(!mobileMenuOpen)}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--ink)] transition-colors hover:bg-[var(--rose)] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Svetainės navigacija"
        >
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => onMobileMenuToggle(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-[var(--edge)] bg-[var(--canvas)] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[var(--edge)] px-5">
              <span className="font-display text-xl font-semibold text-[var(--ink)]">
                Svetainės skyriai
              </span>
              <button
                type="button"
                aria-label="Uždaryti meniu"
                onClick={() => onMobileMenuToggle(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--ink)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-1">
                {ALL_NAV.map((item) => {
                  const active = activeRoute === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        aria-current={active ? 'page' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          handleLinkClick(item.id);
                        }}
                        className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 text-base transition-colors ${
                          active
                            ? 'bg-[var(--paper)] font-semibold text-[var(--wine)] border border-[var(--edge)]'
                            : 'text-[var(--ink)] hover:bg-[var(--rose)]'
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && (
                          <span className="text-xs font-medium text-[var(--wine)]">
                            Aktyvus
                          </span>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="border-t border-[var(--edge)] bg-[var(--paper)] p-4">
              <div className="mb-2 text-xs font-medium text-[var(--muted)]">
                Skaitymo tema
              </div>
              <div
                role="group"
                aria-label="Skaitymo tema"
                className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--edge)] bg-[var(--rose)] p-1"
              >
                {(
                  [
                    { id: 'light', label: 'Diena' },
                    { id: 'dark', label: 'Naktis' },
                    { id: 'auto', label: 'Auto' },
                  ] as { id: ThemePreference; label: string }[]
                ).map((opt) => {
                  const selected = themePreference === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onThemeChange(opt.id)}
                      className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[var(--paper)] text-[var(--ink)] font-semibold shadow-xs border border-[var(--wine)]/40'
                          : 'text-[var(--muted)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
