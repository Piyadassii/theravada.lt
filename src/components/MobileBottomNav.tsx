import { BookOpen, BookText, Compass, Menu, Search } from 'lucide-react';
import { RouteId } from '../types';

interface MobileBottomNavProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  onOpenMenu: () => void;
}

export function MobileBottomNav({
  activeRoute,
  onNavigate,
  onOpenMenu,
}: MobileBottomNavProps) {
  const items: {
    id: RouteId | 'menu';
    label: string;
    icon: typeof BookOpen;
    active: boolean;
  }[] = [
    {
      id: 'vertimai',
      label: 'Vertimai',
      icon: BookOpen,
      active: activeRoute === 'vertimai',
    },
    {
      id: 'mokymas',
      label: 'Mokymas',
      icon: Compass,
      active: activeRoute === 'mokymas',
    },
    {
      id: 'zodinelis',
      label: 'Žodynėlis',
      icon: BookText,
      active: activeRoute === 'zodinelis',
    },
    {
      id: 'paieska',
      label: 'Paieška',
      icon: Search,
      active: activeRoute === 'paieska',
    },
    {
      id: 'menu',
      label: 'Skyriai',
      icon: Menu,
      active: false,
    },
  ];

  return (
    <nav
      aria-label="Greitoji mobilioji navigacija"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--edge)] bg-[var(--header-bg)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-14 max-w-lg grid-cols-5 items-center pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'menu') onOpenMenu();
                else onNavigate(item.id);
              }}
              aria-current={item.active ? 'page' : undefined}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                item.active
                  ? 'text-[var(--wine)] font-semibold'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={item.active ? 2.2 : 1.75} />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
