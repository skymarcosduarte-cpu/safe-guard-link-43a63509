// Home Dashboard Screen for M.A.T.S.
// Compact home dashboard with emergency news and section shortcuts

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Map, 
  Activity, 
  Car, 
  HeartPulse, 
  Users, 
  Settings,
  ChevronRight,
  AlertTriangle,
  MapPin,
  Navigation,
  X,
  MapPinned,
  Radio,
  Radar
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from '@/hooks/useLocation';
import { useCurrentWeather } from '@/hooks/useCurrentWeather';
import { supabase } from '@/integrations/supabase/client';
import { isNative } from '@/lib/capacitor';
import type { TabId } from '@/components/BottomNavigation';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { EmergencyNewsTicker } from '@/components/EmergencyNewsTicker';
import auxilioLogo from '@/assets/auxilioenlinea-logo.png.asset.json';

interface HomeScreenProps {
  onNavigate: (tab: TabId) => void;
}

interface SectionItem {
  id: TabId;
  nav?: TabId;
  label: string;
  icon: React.ReactNode;
  description: string;
  gradient: string;
  iconBg: string;
}

// Comunidad y Ajustes van hasta abajo de la cuadrícula.
const SECTIONS: SectionItem[] = [
  { 
    id: 'alerts', 
    label: 'Sismos', 
    icon: <Activity className="w-6 h-6" strokeWidth={2.5} />,
    description: 'Alertas sísmicas y reportes',
    gradient: 'home-section-alerts',
    iconBg: 'home-section-icon-alerts'
  },
  { 
    id: 'map', 
    label: 'Mapa', 
    icon: <Map className="w-6 h-6" strokeWidth={2.5} />,
    description: 'Ver ubicaciones en tiempo real',
    gradient: 'home-section-map',
    iconBg: 'home-section-icon-map'
  },
  { 
    id: 'resources', 
    label: 'RecurSOS', 
    icon: <HeartPulse className="w-6 h-6" strokeWidth={2.5} />,
    description: 'Recursos de emergencia',
    gradient: 'home-section-resources',
    iconBg: 'home-section-icon-resources'
  },
  { 
    id: 'transit', 
    label: 'Tránsito Seguro', 
    icon: <Car className="w-6 h-6" strokeWidth={2.5} />,
    description: 'Registrar y monitorear viajes',
    gradient: 'home-section-transit',
    iconBg: 'home-section-icon-transit'
  },
];

// Red Mesh y Detector de Señales necesitan Bluetooth: sólo funcionan en la app
// instalada (Android/iPhone). En la versión web se ocultan para no ofrecer algo
// que no puede funcionar.
if (isNative()) {
  SECTIONS.push({
    id: 'status',
    label: 'Red Mesh',
    icon: <Radio className="w-6 h-6" strokeWidth={2.5} />,
    description: 'Red Malla Bluetooth y test mensual',
    gradient: 'home-section-mesh',
    iconBg: 'home-section-icon-mesh',
  });

  SECTIONS.push({
    id: 'detector',
    nav: 'detector',
    label: 'Detector de Señales',
    icon: <Radar className="w-6 h-6" strokeWidth={2.5} />,
    description: 'Encuentra dispositivos activos en zonas de desastre',
    gradient: 'home-section-detector',
    iconBg: 'home-section-icon-detector',
  });
}

// Comunidad y Ajustes: última fila de la cuadrícula.
SECTIONS.push(
  {
    id: 'community',
    label: 'Comunidad',
    icon: <Users className="w-6 h-6" strokeWidth={2.5} />,
    description: 'AviSOS, Noticias y Marketplace',
    gradient: 'home-section-community',
    iconBg: 'home-section-icon-community',
  },
  {
    id: 'settings',
    label: 'Ajustes',
    icon: <Settings className="w-6 h-6" strokeWidth={2.5} />,
    description: 'Configuración y perfil',
    gradient: 'home-section-settings',
    iconBg: 'home-section-icon-settings',
  },
);

// Types for emergency alerts
interface EmergencyAlert {
  id: string;
  type: 'panic' | 'help';
  panicType?: string;
  helpKind?: string;
  lat: number;
  lng: number;
  message?: string;
  creatorName: string;
  createdAt: Date;
}

const PANIC_LABELS: Record<string, { label: string; emoji: string }> = {
  medical: { label: 'Emergencia Médica', emoji: '🏥' },
  AMBULANCIA: { label: 'Ambulancia', emoji: '🚑' },
  AMBULANCIA_TERCERO: { label: 'Ambulancia para Tercero', emoji: '🚑' },
  fire: { label: 'Incendio', emoji: '🔥' },
  assault: { label: 'Asalto', emoji: '🚨' },
  accident: { label: 'Accidente', emoji: '💥' },
  natural: { label: 'Desastre Natural', emoji: '🌊' },
  other: { label: 'Emergencia', emoji: '⚠️' },
};

const HELP_LABELS: Record<string, { label: string; emoji: string }> = {
  medical: { label: 'Ayuda Médica', emoji: '🏥' },
  mechanical: { label: 'Ayuda Mecánica', emoji: '🔧' },
  fuel: { label: 'Sin Combustible', emoji: '⛽' },
  directions: { label: 'Orientación', emoji: '🧭' },
  other: { label: 'Ayuda', emoji: '🆘' },
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const { profile, user } = useAuth();
  const { position } = useLocation();
  const { weather, loading: weatherLoading } = useCurrentWeather(
    position?.lat ?? null,
    position?.lng ?? null
  );
  const [emergencyAlerts, setEmergencyAlerts] = useState<EmergencyAlert[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

  // Fetch active emergency alerts
  const fetchEmergencyAlerts = useCallback(async () => {
    try {
      // Fetch active panic events (not resolved, within last 2 hours)
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
      
      // Use simple queries without FK joins - profiles_public doesn't have FK relationship
      const [panicResult, helpResult] = await Promise.all([
        supabase
          .from('panic_events')
          .select('id, panic_type, lat, lng, message, created_at, user_id')
          .eq('resolved', false)
          .gte('created_at', twoHoursAgo)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('help_requests')
          .select('id, kind, lat, lng, message, created_at, user_id')
          .eq('resolved', false)
          .gte('created_at', twoHoursAgo)
          .order('created_at', { ascending: false })
          .limit(5)
      ]);

      if (panicResult.error) {
        console.error('[HomeScreen] Panic query error:', panicResult.error);
      }
      if (helpResult.error) {
        console.error('[HomeScreen] Help query error:', helpResult.error);
      }

      // Collect all unique user IDs to fetch nicknames
      const userIds = new Set<string>();
      panicResult.data?.forEach(e => userIds.add(e.user_id));
      helpResult.data?.forEach(r => userIds.add(r.user_id));

      // Fetch profiles in a separate query
      let profilesMap: Record<string, string> = {};
      if (userIds.size > 0) {
        const { data: profiles } = await supabase
          .from('profiles_public')
          .select('user_id, nickname')
          .in('user_id', Array.from(userIds));
        
        if (profiles) {
          profiles.forEach(p => {
            profilesMap[p.user_id] = p.nickname || 'Usuario';
          });
        }
      }

      const alerts: EmergencyAlert[] = [];

      // Process panic events
      if (panicResult.data) {
        for (const event of panicResult.data) {
          // Skip own alerts
          if (event.user_id === user?.id) continue;
          
          alerts.push({
            id: `panic-${event.id}`,
            type: 'panic',
            panicType: event.panic_type,
            lat: event.lat,
            lng: event.lng,
            message: event.message || undefined,
            creatorName: profilesMap[event.user_id] || 'Usuario',
            createdAt: new Date(event.created_at ?? Date.now()),
          });
        }
      }

      // Process help requests
      if (helpResult.data) {
        for (const req of helpResult.data) {
          // Skip own alerts
          if (req.user_id === user?.id) continue;
          
          alerts.push({
            id: `help-${req.id}`,
            type: 'help',
            helpKind: req.kind,
            lat: req.lat,
            lng: req.lng,
            message: req.message || undefined,
            creatorName: profilesMap[req.user_id] || 'Usuario',
            createdAt: new Date(req.created_at ?? Date.now()),
          });
        }
      }

      // Sort by most recent
      alerts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      console.log('[HomeScreen] Loaded emergency alerts:', alerts.length);
      setEmergencyAlerts(alerts);
    } catch (e) {
      console.error('[HomeScreen] Error fetching emergency alerts:', e);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchEmergencyAlerts();
    
    // Refresh every 30 seconds
    const interval = setInterval(() => {
        fetchEmergencyAlerts();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [fetchEmergencyAlerts]);

  // Subscribe to realtime updates for panic events and help requests
  useEffect(() => {
    const channel = supabase
      .channel('home-emergency-alerts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'panic_events' }, () => {
        fetchEmergencyAlerts();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'help_requests' }, () => {
        fetchEmergencyAlerts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchEmergencyAlerts]);

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 19) return 'Buenas tardes';
    return 'Buenas noches';
  };

  // Get user's first name
  const firstName = profile?.full_name?.split(' ')[0] || profile?.nickname || 'Usuario';

  // Format today's date
  const todayDate = format(new Date(), "EEEE, d 'de' MMMM yyyy", { locale: es });

  // Filter out dismissed alerts
  const activeAlerts = emergencyAlerts.filter(a => !dismissedAlerts.has(a.id));

  const handleDismissAlert = (alertId: string) => {
    setDismissedAlerts(prev => new Set([...prev, alertId]));
  };

  const openGoogleMaps = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  const navigateToLocation = (lat: number, lng: number) => {
    // Use Google Maps navigation URL for directions
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`, '_blank');
  };

  const getAlertInfo = (alert: EmergencyAlert) => {
    if (alert.type === 'panic') {
      const info = PANIC_LABELS[alert.panicType || 'other'] || PANIC_LABELS.other;
      return { ...info, isPanic: true };
    }
    const info = HELP_LABELS[alert.helpKind || 'other'] || HELP_LABELS.other;
    return { ...info, isPanic: false };
  };

  return (
    <div className="flex-1 overflow-auto pb-24">
      <div className="mx-auto max-w-3xl px-4 pt-4 space-y-4">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-foreground break-words">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground capitalize">{todayDate}</p>
        </div>

        {/* Emergency Alerts Banner - Prominent position right after greeting */}
        {activeAlerts.length > 0 && (
          <motion.div 
            className="space-y-3"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Header */}
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive animate-pulse" />
              <span className="text-sm font-bold text-destructive uppercase tracking-wide">
                {activeAlerts.length === 1 ? 'Emergencia Activa' : `${activeAlerts.length} Emergencias Activas`}
              </span>
            </div>

            {activeAlerts.slice(0, 3).map((alert, index) => {
              const info = getAlertInfo(alert);
              return (
                <motion.div 
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className={cn(
                    "relative rounded-xl p-4 border-2 shadow-md",
                    info.isPanic 
                      ? "bg-destructive/15 border-destructive" 
                      : "bg-orange-500/15 border-orange-500"
                  )}
                >
                  {/* Pulsing indicator */}
                  <div className="absolute top-3 right-3">
                    <span className="relative flex h-3 w-3">
                      <span className={cn(
                        "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                        info.isPanic ? "bg-destructive" : "bg-orange-500"
                      )} />
                      <span className={cn(
                        "relative inline-flex rounded-full h-3 w-3",
                        info.isPanic ? "bg-destructive" : "bg-orange-500"
                      )} />
                    </span>
                  </div>

                  <div className="flex items-start gap-3">
                    {/* Alert Icon */}
                    <div className={cn(
                      "flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center",
                      info.isPanic ? "bg-destructive/30" : "bg-orange-500/30"
                    )}>
                      <span className="text-2xl">{info.emoji}</span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-6">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={cn(
                          "text-sm font-bold",
                          info.isPanic ? "text-destructive" : "text-orange-600 dark:text-orange-400"
                        )}>
                          {info.isPanic ? '🚨 ALERTA' : '🆘 AYUDA'}
                        </span>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {formatDistanceToNow(alert.createdAt, { addSuffix: true, locale: es })}
                        </span>
                      </div>
                      <p className="text-base font-semibold text-foreground mt-1">
                        {info.label}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        por <span className="font-medium text-foreground">{alert.creatorName}</span>
                      </p>
                      {alert.message && (
                        <p className="text-sm text-muted-foreground italic mt-1 line-clamp-2">
                          "{alert.message}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions - More prominent */}
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/50">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2"
                      onClick={() => onNavigate('map')}
                    >
                      <MapPin className="w-4 h-4" />
                      Ver en Mapa
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1 gap-2"
                      onClick={() => navigateToLocation(alert.lat, alert.lng)}
                    >
                      <Navigation className="w-4 h-4" />
                      Cómo llegar
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 flex-shrink-0"
                      onClick={() => handleDismissAlert(alert.id)}
                      title="Descartar"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
            
            {/* Show more indicator */}
            {activeAlerts.length > 3 && (
              <button
                onClick={() => onNavigate('map')}
                className="w-full text-center text-sm font-medium text-primary hover:text-primary/80 py-2 bg-primary/10 rounded-lg"
              >
                +{activeAlerts.length - 3} alertas más · Ver todas en Mapa →
              </button>
            )}
          </motion.div>
        )}

        {/* Compact weather strip */}
        {(weather || weatherLoading) && (
          <div className="flex items-center gap-3 py-2">
            <span className="text-3xl shrink-0" aria-hidden="true">{weather?.icon ?? '☁️'}</span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPinned className="w-4 h-4 shrink-0" /><span className="truncate">{weather?.locationName || 'Obteniendo ubicación…'}</span></p>
              <p className="text-sm text-muted-foreground">{weather?.description ?? 'Consultando clima…'}</p>
            </div>
            {weather && <span className="text-2xl font-semibold text-foreground shrink-0">{weather.temperature}°</span>}
          </div>
        )}

        <EmergencyNewsTicker />

        {/* Compact two-column shortcuts */}
        <nav aria-label="Secciones" className="grid grid-cols-2 gap-3">
          {SECTIONS.map(section => (
            <Button
              key={section.id}
              variant="outline"
              data-section={section.id}
              className="home-shortcut h-auto min-h-[116px] w-full flex-col items-start justify-start gap-2 whitespace-normal rounded-lg p-3 text-left sm:min-h-[124px] sm:p-4"
              onClick={() => onNavigate(section.nav ?? section.id)}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="home-shortcut-icon flex h-9 w-9 items-center justify-center rounded-md [&_svg]:size-6">{section.icon}</span>
                <ChevronRight className="text-muted-foreground" />
              </span>
              <span className="block w-full min-w-0">
                <span className="block text-base font-semibold leading-snug break-words">{section.label}</span>
                <span className="block text-sm font-normal text-muted-foreground leading-snug mt-1 break-words">{section.description}</span>
              </span>
            </Button>
          ))}
        </nav>
        <div className="flex justify-center py-2 sm:py-4">
          <Button asChild variant="link" className="h-auto w-auto max-w-[190px] p-0 rounded-lg focus-visible:ring-ring sm:max-w-[280px]">
            <a href="https://auxilioenlinea.com" target="_blank" rel="noopener noreferrer" aria-label="Visitar auxilioenlinea.com">
              <img src={auxilioLogo.url} alt="auxilioenlinea.com — recursos para emergencias" width={1648} height={462} className="block h-auto w-full max-w-[190px] object-contain sm:max-w-[280px]" />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;
