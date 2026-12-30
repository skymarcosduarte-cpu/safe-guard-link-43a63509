// Guía del Usuario Paso a Paso — M.A.T.S.
// Texto grande, muy descriptiva, muchas páginas

import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, X, Heart, AlertTriangle, Car, Video, Phone, Siren, Lock, Ambulance, HeartPulse, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { MatsLogo } from '@/components/MatsLogo';
import { GuidePdfButton } from '@/components/GuidePdfButton';
import { motion, AnimatePresence } from 'framer-motion';

interface GuidePageData {
  icon: React.ReactNode;
  title: string;
  sections: {
    heading?: string;
    paragraphs: string[];
    tip?: string;
    warning?: string;
  }[];
  accentColor: string;
}

export const GUIDE_PAGES: GuidePageData[] = [
  {
    icon: <Heart className="w-14 h-14" />,
    title: "¡Bienvenido a M.A.T.S.!",
    accentColor: 'text-primary',
    sections: [
      {
        paragraphs: [
          "M.A.T.S. es una comunidad cerrada donde nos cuidamos entre todos. No es una empresa de seguridad privada.",
          "La app tiene tres partes: Tránsito Seguro para acompañar tus viajes, el botón SOS para pedir ayuda y RecurSOS con información de emergencia.",
        ],
        tip: "Agrega M.A.T.S. a tu pantalla de inicio para abrirla con un toque.",
      },
      {
        heading: "¿Cómo me muevo por la app?",
        paragraphs: [
          "Abajo están Inicio, Tránsito y Ajustes. El botón rojo SOS siempre está arriba a la derecha.",
          "En Inicio encuentras también RecurSOS.",
        ],
      },
    ],
  },
  {
    icon: <Siren className="w-14 h-14" />,
    title: "Botón SOS",
    accentColor: 'text-panic',
    sections: [
      {
        paragraphs: [
          "1. Toca SOS arriba a la derecha y confirma que necesitas ayuda.",
          "2. Elige qué necesitas: ambulancia, bomberos, policía, Protección Civil o grúa.",
          "3. Si puedes, agrega un mensaje o tu voz, y envía la alerta.",
        ],
        warning: "Úsalo sólo en emergencias reales. M.A.T.S. no sustituye al 911: llama también si puedes.",
      },
      {
        heading: "¿Quién recibe mi alerta?",
        paragraphs: [
          "Quienes tengan la app abierta ven la alerta con sonido y tu ubicación. También se envía un correo a la guardia.",
          "Después de enviarla puedes avisar por WhatsApp a tus contactos de emergencia. Tú tocas enviar; no salen solos.",
          "Tu alerta queda visible arriba de la pantalla hasta que la canceles o alguien la marque como resuelta.",
        ],
        tip: "La app no avisa a quienes la tienen cerrada.",
      },
    ],
  },
  {
    icon: <Ambulance className="w-14 h-14" />,
    title: "Si alguien pide ayuda",
    accentColor: 'text-destructive',
    sections: [
      {
        paragraphs: [
          "Verás una alerta a pantalla completa con el nombre, el tipo de ayuda y el lugar.",
          "Toca «Voy en camino» para avisarle que vas. Luego usa «Cómo llegar» para abrir la ruta en Google Maps.",
          "Al llegar toca «Ya llegué». Si no puedes ir, toca «No puedo ir» para que lo sepa.",
        ],
        warning: "No te pongas en riesgo. Espera a los servicios de emergencia si el lugar no es seguro.",
      },
    ],
  },
  {
    icon: <Car className="w-14 h-14" />,
    title: "Registrar un viaje",
    accentColor: 'text-accent',
    sections: [
      {
        paragraphs: [
          "1. Entra a Tránsito Seguro y toca «Nuevo Viaje».",
          "2. Elige auto, avión, helicóptero, bicicleta, moto o autobús.",
          "3. Escribe origen, destino y hora estimada de llegada. En autobús puedes poner la empresa y las placas.",
          "4. Registra el viaje y compártelo por WhatsApp con tu familia.",
        ],
        tip: "El enlace funciona para personas que no tienen la app.",
      },
      {
        heading: "¿Cuándo se comparte mi ubicación?",
        paragraphs: [
          "Sólo mientras tienes un viaje activo. Al llegar deja de compartirse.",
          "Mantén la app abierta durante el viaje: con la app cerrada el teléfono puede dejar de enviar tu ubicación.",
        ],
      },
    ],
  },
  {
    icon: <CheckCircle className="w-14 h-14" />,
    title: "Llegadas y atrasos",
    accentColor: 'text-safe',
    sections: [
      {
        paragraphs: [
          "Toca «¡Ya llegué!» al terminar. Si lo olvidas, la app abierta puede detectar que llegaste y cerrar el viaje.",
          "Si pasan 30 minutos de tu hora estimada, la app te pregunta si estás bien y avisa del atraso.",
          "Puedes ampliar la hora de llegada en cualquier momento.",
        ],
        warning: "Los viajes sin cerrar se borran después de 72 horas.",
      },
    ],
  },
  {
    icon: <AlertTriangle className="w-14 h-14" />,
    title: "Reportes de carretera",
    accentColor: 'text-warning',
    sections: [
      {
        paragraphs: [
          "En Tránsito Seguro toca «Reportar» para avisar de accidentes, bloqueos, neblina, casetas u otros peligros.",
          "Puedes agregar fotos y voz. Otros miembros pueden confirmar tu reporte.",
        ],
        tip: "Si vas manejando, pide a tu acompañante que haga el reporte.",
      },
    ],
  },
  {
    icon: <Video className="w-14 h-14" />,
    title: "Grabación de emergencia",
    accentColor: 'text-destructive',
    sections: [
      {
        paragraphs: [
          "El ícono de cámara, arriba, graba clips de 15 segundos durante un máximo de 5 minutos.",
          "Los videos quedan guardados en Ajustes, en «Mis Grabaciones de Emergencia». Al terminar puedes compartirlos con tus contactos.",
        ],
        warning: "Úsala sólo ante una emergencia o sospecha de peligro.",
      },
    ],
  },
  {
    icon: <HeartPulse className="w-14 h-14" />,
    title: "RecurSOS",
    accentColor: 'text-destructive',
    sections: [
      {
        paragraphs: [
          "Ritmo de compresiones: marca 110 por minuto para RCP.",
          "Directorio: teléfonos de Protección Civil y Cruz Roja de varios países.",
          "Guías de emergencia: primeros auxilios y protocolos de seguridad.",
          "Canal Zello y AlertaQR: se abren en otra pestaña.",
        ],
      },
    ],
  },
  {
    icon: <Phone className="w-14 h-14" />,
    title: "Contactos de emergencia",
    accentColor: 'text-panic',
    sections: [
      {
        paragraphs: [
          "1. Entra a Ajustes y busca «Contactos de Emergencia».",
          "2. Agrega hasta 5 personas con nombre y teléfono.",
          "3. Marca como principal a quien quieras avisar primero.",
        ],
        tip: "Agrega al menos dos contactos.",
      },
    ],
  },
  {
    icon: <Lock className="w-14 h-14" />,
    title: "Tu información",
    accentColor: 'text-primary',
    sections: [
      {
        paragraphs: [
          "En Ajustes puedes editar tu perfil, tus datos médicos y tu privacidad, y descargar o eliminar tu información.",
          "Para actualizar la app usa «Forzar Actualización» en Ajustes.",
        ],
      },
    ],
  },
];

interface UserGuideStepByStepProps {
  onClose?: () => void;
}

export const UserGuideStepByStep: React.FC<UserGuideStepByStepProps> = ({ onClose }) => {
  const handleClose = onClose || (() => window.history.back());
  const [currentPage, setCurrentPage] = useState(0);
  const page = GUIDE_PAGES[currentPage];
  const isFirst = currentPage === 0;
  const isLast = currentPage === GUIDE_PAGES.length - 1;

  return (
    <div className="fixed inset-0 z-[100000] bg-background flex flex-col">
      {/* Header */}
      <header
        className="flex items-center justify-between p-4 border-b border-border bg-card/95 backdrop-blur-sm"
        style={{ paddingTop: 'calc(1rem + env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex items-center gap-3">
          <MatsLogo size={28} />
          <h1 className="text-lg font-bold text-foreground">Guía Paso a Paso</h1>
        </div>
        <div className="flex items-center gap-2">
        <GuidePdfButton />
        <button
          onClick={handleClose}
          className="p-2 rounded-full hover:bg-muted transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>
        </div>
      </header>


      {/* Progress bar */}
      <div className="px-4 py-2 bg-muted/30">
        <div className="flex gap-0.5">
          {GUIDE_PAGES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPage(idx)}
              className={cn(
                'h-2 flex-1 rounded-full transition-colors',
                idx <= currentPage ? 'bg-primary' : 'bg-muted'
              )}
              aria-label={`Ir a página ${idx + 1}`}
            />
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-1 text-center font-medium">
          Página {currentPage + 1} de {GUIDE_PAGES.length}
        </p>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.2 }}
            className="p-6 space-y-6"
          >
            {/* Icon + Title */}
            <div className="text-center space-y-3">
              <div className={cn(
                'w-24 h-24 mx-auto rounded-2xl flex items-center justify-center',
                'bg-gradient-to-br from-card to-muted shadow-lg',
                page.accentColor
              )}>
                {page.icon}
              </div>
              <h2 className="text-2xl font-bold text-foreground leading-tight">
                {page.title}
              </h2>
            </div>

            {/* Sections */}
            {page.sections.map((section, sIdx) => (
              <div key={sIdx} className="space-y-3">
                {section.heading && (
                  <h3 className="text-xl font-bold text-foreground border-b border-border pb-2">
                    {section.heading}
                  </h3>
                )}

                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-lg leading-relaxed text-foreground">
                    {p}
                  </p>
                ))}

                {section.tip && (
                  <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
                    <p className="text-base text-primary leading-relaxed">
                      💡 <strong>Consejo:</strong> {section.tip}
                    </p>
                  </div>
                )}

                {section.warning && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4">
                    <p className="text-base text-destructive leading-relaxed">
                      ⚠️ <strong>Importante:</strong> {section.warning}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </ScrollArea>

      {/* Footer nav */}
      <footer
        className="flex gap-3 p-4 border-t border-border bg-card/95"
        style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {!isFirst && (
          <Button variant="outline" onClick={() => setCurrentPage(p => p - 1)} className="flex-1 h-14 text-lg gap-2">
            <ChevronLeft className="w-5 h-5" />
            Anterior
          </Button>
        )}
        <Button
          onClick={() => isLast ? handleClose() : setCurrentPage(p => p + 1)}
          className={cn('flex-1 h-14 text-lg gap-2', isLast && 'bg-safe hover:bg-safe/90')}
        >
          {isLast ? (
            <>
              <CheckCircle className="w-5 h-5" />
              ¡Entendido!
            </>
          ) : (
            <>
              Siguiente
              <ChevronRight className="w-5 h-5" />
            </>
          )}
        </Button>
      </footer>
    </div>
  );
};

export default UserGuideStepByStep;
