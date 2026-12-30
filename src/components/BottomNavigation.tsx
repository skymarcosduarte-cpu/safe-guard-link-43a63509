import { Car, Home, Settings, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUpdateAvailable } from '@/hooks/useUpdateCheck';

export type TabId = 'home' | 'transit' | 'resources' | 'settings';

const NAV_ITEMS: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'transit', label: 'Tránsito', icon: Car },
  { id: 'settings', label: 'Ajustes', icon: Settings },
];

interface BottomNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  const updateAvailable = useUpdateAvailable();

  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      <a
        href="https://auxilioenlinea.com"
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-5 items-center justify-center gap-1 text-[11px] text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Powered by: <span className="text-primary underline underline-offset-2">auxilioenlinea.com</span>
      </a>
      <div className="relative flex h-12 items-center justify-around px-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={cn(
                'touch-target flex h-full flex-1 flex-col items-center justify-center gap-0.5 transition-all',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="relative">
                <Icon className="h-5 w-5" />
                {id === 'settings' && updateAvailable && (
                  <span className="absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full bg-primary" />
                )}
              </span>
              <span className={cn('text-[11px] font-medium leading-tight', isActive && 'font-semibold')}>{label}</span>
              {isActive && <span className="absolute bottom-0 h-0.5 w-12 rounded-t-full bg-primary" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
