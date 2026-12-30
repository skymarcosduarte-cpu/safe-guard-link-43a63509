// Inicio: Tránsito Seguro como acción principal, RecurSOS, Ajustes y alertas SOS activas.
import { format, formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Car, ChevronRight, HandHeart, HeartPulse, Navigation, Settings } from 'lucide-react';
import matsChristmasLogo from '@/assets/mats-christmas-logo.png.asset.json';
import type { TabId } from '@/components/BottomNavigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import type { PanicAlert } from '@/hooks/usePanicAlerts';
import { getPanicLabel, openDirections } from '@/lib/panicLabels';
import { cn } from '@/lib/utils';

interface HomeScreenProps {
  onNavigate: (tab: TabId) => void;
  alerts?: PanicAlert[];
  respondingId?: string;
  onRespond?: (alert: PanicAlert) => void;
}

const SECTIONS: { id: TabId; label: string; description: string; icon: typeof Car; primary?: boolean }[] = [
  { id: 'transit', label: 'Tránsito Seguro', description: 'Registrar y seguir viajes', icon: Car, primary: true },
  { id: 'resources', label: 'RecurSOS', description: 'RCP, teléfonos y guías', icon: HeartPulse },
  { id: 'settings', label: 'Ajustes', description: 'Perfil y contactos', icon: Settings },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  return hour < 19 ? 'Buenas tardes' : 'Buenas noches';
};

export function HomeScreen({ onNavigate, alerts = [], respondingId, onRespond }: HomeScreenProps) {
  const { profile } = useAuth();
  const firstName = profile?.full_name?.split(' ')[0] || profile?.nickname || 'Usuario';

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 pb-6 pt-4">
      <div className="space-y-1">
        <h1 className="break-words text-xl font-semibold text-foreground">
          {getGreeting()}, {firstName}
        </h1>
        <p className="text-sm text-muted-foreground">
          {format(new Date(), "EEEE, d 'de' MMMM yyyy", { locale: es })}
        </p>
      </div>

      {alerts.length > 0 && (
        <section aria-label="Alertas SOS activas" className="space-y-3">
          <h2 className="text-lg font-bold text-destructive">
            {alerts.length === 1 ? 'Alerta SOS activa' : `${alerts.length} alertas SOS activas`}
          </h2>
          {alerts.map((alert) => {
            const { label, emoji } = getPanicLabel(alert.panicType);
            return (
              <article key={alert.id} className="rounded-lg border-2 border-destructive bg-destructive/10 p-4">
                <p className="text-base font-bold">{emoji} {label}</p>
                <p className="text-sm">
                  {alert.creatorName} · {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true, locale: es })}
                </p>
                {alert.message && <p className="mt-1 text-sm">«{alert.message}»</p>}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {onRespond && respondingId !== alert.id && (
                    <Button variant="destructive" onClick={() => onRespond(alert)}>
                      <HandHeart /> Voy en camino
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => openDirections(alert.lat, alert.lng)}>
                    <Navigation /> Cómo llegar
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <nav aria-label="Secciones" className="grid grid-cols-2 gap-3">
        {SECTIONS.map(({ id, label, description, icon: Icon, primary }) => (
          <Button
            key={id}
            variant="outline"
            data-section={id}
            className={cn(
              'home-shortcut h-auto min-h-[116px] w-full flex-col items-start justify-start gap-2 whitespace-normal rounded-lg p-3 text-left sm:min-h-[124px] sm:p-4',
              primary && 'col-span-2 min-h-[148px] sm:min-h-[160px]',
            )}
            onClick={() => onNavigate(id)}
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span className={cn(
                'home-shortcut-icon flex h-9 w-9 items-center justify-center rounded-md [&_svg]:size-6',
                primary && 'h-14 w-14 [&_svg]:size-9',
              )}>
                <Icon strokeWidth={2.5} />
              </span>
              <ChevronRight className="text-muted-foreground" />
            </span>
            <span className="block w-full min-w-0">
              <span className={cn('block break-words text-base font-semibold leading-snug', primary && 'text-2xl font-bold')}>{label}</span>
              <span className={cn('mt-1 block break-words text-sm font-normal leading-snug text-muted-foreground', primary && 'text-base')}>{description}</span>
            </span>
          </Button>
        ))}
      </nav>

      <div className="flex justify-center py-2 sm:py-4">
        <a
          href="https://auxilioenlinea.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visitar auxilioenlinea.com"
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <img
            src={matsChristmasLogo.url}
            alt="M.A.T.S. con gorro navideño"
            width={1254}
            height={1254}
            className="block h-auto w-full max-w-[120px] object-contain sm:max-w-[168px]"
          />
        </a>
      </div>
    </div>
  );
}
