import { useCallback, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import articlesDataRaw from './data/articles.json';
import { ArticleView } from './components/ArticleView';
import { Footer } from './components/Footer';
import { GlossaryView } from './components/GlossaryView';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SiteSearchView } from './components/SiteSearchView';
import { SuttaLibrary } from './components/SuttaLibrary';
import { useTheme } from './hooks/useTheme';
import { ArticlesData, RouteId } from './types';

const articlesData = articlesDataRaw as ArticlesData;

const VALID_ROUTES: RouteId[] = [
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

function parseHash(): { route: RouteId; articleId?: string } {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return { route: 'vertimai' };
  const [first, second] = raw.split('/');
  if (VALID_ROUTES.includes(first as RouteId)) {
    return { route: first as RouteId, articleId: second || undefined };
  }
  return { route: 'vertimai' };
}

export default function App() {
  const { preference, updatePreference } = useTheme();
  const [routeState, setRouteState] = useState<{
    route: RouteId;
    articleId?: string;
  }>(() => parseHash());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setRouteState(parseHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((route: RouteId, articleId?: string) => {
    const nextHash = articleId ? `#${route}/${articleId}` : `#${route}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    setRouteState({ route, articleId });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeSection = articlesData.sections.find(
    (sec) => sec.slug === routeState.route
  );

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--canvas)] text-[var(--ink)]">
      <Header
        activeRoute={routeState.route}
        onNavigate={navigate}
        themePreference={preference}
        onThemeChange={updatePreference}
        mobileMenuOpen={mobileMenuOpen}
        onMobileMenuToggle={setMobileMenuOpen}
      />

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {routeState.route === 'vertimai' && (
          <SuttaLibrary onNavigate={navigate} />
        )}

        {activeSection && (
          <ArticleView
            section={activeSection}
            initialArticleId={routeState.articleId}
            onNavigate={navigate}
          />
        )}

        {routeState.route === 'zodinelis' && (
          <GlossaryView
            title={articlesData.zodinelis.title}
            image={articlesData.zodinelis.image}
            entries={articlesData.zodinelis.entries}
            onNavigate={navigate}
          />
        )}

        {routeState.route === 'prisidekite' && (
          <ArticleView
            singleArticle={{
              ...articlesData.prisidekite,
              subtitle:
                'Pagalba redagavimui, straipsniams, suttų vertimams ir svetainės palaikymui',
            }}
            onNavigate={navigate}
          />
        )}

        {routeState.route === 'paieska' && (
          <SiteSearchView onNavigate={navigate} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <MobileBottomNav
        activeRoute={routeState.route}
        onNavigate={navigate}
        onOpenMenu={() => setMobileMenuOpen(true)}
      />
      <Analytics />
    </div>
  );
}
