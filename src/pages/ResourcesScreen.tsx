import React, { useState, useEffect } from 'react';
import { BookOpen, Phone, Radio, Cctv, HeartPulse, QrCode } from 'lucide-react';
import { SectionLanding, SectionLandingItem } from '@/components/SectionLanding';
import { BackToHomeButton } from '@/components/BackToHomeButton';
import EmergencyGuidesScreen from '@/components/EmergencyGuidesScreen';
import EmergencyDirectory from '@/components/EmergencyDirectory';
import MonitoringCenter from '@/components/MonitoringCenter';
import RcpRhythm from '@/components/RcpRhythm';

type SubView = 'landing' | 'guides' | 'directory' | 'zello' | 'monitoring' | 'rcp';

interface ResourcesScreenProps {
  onGoHome?: () => void;
  initialSubView?: SubView;
}

export default function ResourcesScreen({ onGoHome, initialSubView }: ResourcesScreenProps) {
  const [subView, setSubView] = useState<SubView>(initialSubView || 'landing');

  // Sync when initialSubView changes (e.g. after panic alert)
  useEffect(() => {
    if (initialSubView) {
      setSubView(initialSubView);
    }
  }, [initialSubView]);

  const items: SectionLandingItem[] = [
    {
      id: 'rcp',
      label: 'Ritmo de compresiones',
      description: 'RCP · 110 compresiones por minuto',
      icon: <HeartPulse className="w-8 h-8 text-destructive-foreground" strokeWidth={2.5} />,
      iconBg: 'bg-destructive',
      borderColor: 'border-destructive/40',
      onClick: () => setSubView('rcp'),
    },
    {
      id: 'directory',
      label: 'Directorio PC y Cruz Roja',
      description: 'Protección Civil y Cruz Roja Internacional — teléfonos, ubicaciones y servicios por país',
      icon: <Phone className="w-8 h-8 text-white" strokeWidth={2.5} />,
      iconBg: 'bg-[hsl(0,90%,50%)]',
      borderColor: 'border-[hsl(0,90%,50%)]/40',
      onClick: () => setSubView('directory'),
    },
    {
      id: 'guides',
      label: 'Guías de Emergencias',
      description: 'Recursos educativos, primeros auxilios, protocolos de seguridad y más',
      icon: <BookOpen className="w-8 h-8 text-white" strokeWidth={2.5} />,
      iconBg: 'bg-[hsl(25,100%,50%)]',
      borderColor: 'border-[hsl(25,100%,50%)]/40',
      onClick: () => setSubView('guides'),
    },
    {
      id: 'monitoring',
      label: 'Centro de Monitoreo',
      description: 'feeds de noticias en vivo',
      icon: <Cctv className="w-8 h-8 text-white" strokeWidth={2.5} />,
      iconBg: 'bg-[hsl(150,100%,35%)]',
      borderColor: 'border-[hsl(150,100%,35%)]/40',
      onClick: () => setSubView('monitoring'),
    },
    {
      id: 'zello',
      label: 'Canal Zello',
      description: 'Únete al canal de radio PoC de la comunidad EMERGENCIAS ARABA en Zello',
      icon: <Radio className="w-8 h-8 text-white" strokeWidth={2.5} />,
      iconBg: 'bg-[hsl(28,100%,45%)]',
      borderColor: 'border-[hsl(28,100%,45%)]/40',
      onClick: () => window.open('https://on.zello.com/7lk8s2', '_blank', 'noopener,noreferrer'),
    },
    {
      id: 'alertaqr',
      label: 'Imprime tu Código QR de AlertaQR gratis',
      description: 'Abre alertaqr.com en una pestaña nueva',
      icon: <QrCode className="w-8 h-8 text-white" strokeWidth={2.5} />,
      iconBg: 'bg-[hsl(195,100%,35%)]',
      borderColor: 'border-[hsl(195,100%,35%)]/40',
      onClick: () => window.open('https://alertaqr.com', '_blank', 'noopener,noreferrer'),
    },
  ];

  if (subView === 'rcp') {
    return <RcpRhythm onBack={() => setSubView('landing')} />;
  }

  if (subView === 'guides') {
    return (
      <div className="flex flex-col h-full bg-background">
        <div className="flex items-center gap-3 p-4 pb-0">
          <BackToHomeButton onClick={() => setSubView('landing')} />
          <h1 className="text-xl font-bold">Guías de Emergencias</h1>
        </div>
        <EmergencyGuidesScreen />
      </div>
    );
  }

  if (subView === 'monitoring') {
    return <MonitoringCenter onBack={() => setSubView('landing')} />;
  }

  if (subView === 'directory') {
    return (
      <div className="flex flex-col h-full bg-background">
        <div className="flex items-center gap-3 p-4 pb-0">
          <BackToHomeButton onClick={() => setSubView('landing')} />
          <h1 className="text-xl font-bold">Directorio PC y Cruz Roja</h1>
        </div>
        <EmergencyDirectory />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {onGoHome && (
        <div className="flex items-center gap-3 p-4 pb-0">
          <BackToHomeButton onClick={onGoHome} />
        </div>
      )}
      <SectionLanding
        title="RecurSOS"
        subtitle="Directorio de emergencias y guías de protección"
        items={items}
      />
    </div>
  );
}
