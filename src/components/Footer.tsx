import { RouteId } from '../types';
import { TheravadaLogo } from './TheravadaLogo';

interface FooterProps {
  onNavigate: (route: RouteId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const links: { id: RouteId; label: string }[] = [
    { id: 'pradzia', label: 'Senolių mokymas' },
    { id: 'budizmas', label: 'Budizmas' },
    { id: 'nuorodos', label: 'Nuorodos' },
    { id: 'prisidekite', label: 'Prisidėkite' },
    { id: 'zodinelis', label: 'Žodynėlis' },
  ];

  return (
    <footer className="border-t border-[var(--edge)] bg-[var(--rose)] pb-16 text-[var(--muted)] lg:pb-0">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5 text-[var(--ink)]">
          <TheravadaLogo className="h-6 w-6 shrink-0" />
          <span>© 2026 Theravados budizmas</span>
        </div>
        <nav
          aria-label="Papildoma informacija"
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.id);
              }}
              className="whitespace-nowrap text-[var(--muted)] underline-offset-4 transition-colors hover:text-[var(--wine)] hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
