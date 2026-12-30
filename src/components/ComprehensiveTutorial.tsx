// Comprehensive Tutorial Component for COMUNIDAD EX SOS / M.A.T.S.
// Compact version with emphasis on key features

import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { diagLog } from '@/lib/diagnosticLogger';
import { AlertTriangle, Car, ChevronRight, ChevronLeft, Check, Heart, Shield, Lock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MatsLogo } from '@/components/MatsLogo';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface TutorialSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  steps: TutorialStep[];
}

interface TutorialStep {
  title: string;
  content: React.ReactNode;
  illustration?: React.ReactNode;
  tip?: string;
  important?: boolean;
}

const paragraphs = (items: string[]) => (
  <div className="space-y-4">
    {items.map((item) => <p key={item} className="text-lg leading-relaxed">{item}</p>)}
  </div>
);

const TUTORIAL_SECTIONS: TutorialSection[] = [
  {
    id: 'welcome',
    title: "Bienvenida",
    icon: <Heart className="w-6 h-6" />,
    color: 'text-primary',
    steps: [
      {
        title: "¡Bienvenido a M.A.T.S.!",
        content: paragraphs([
          "Una comunidad para acompañar tus viajes y pedir ayuda en una emergencia.",
          "Abajo están Inicio, Tránsito y Ajustes. El botón rojo SOS siempre está arriba.",
        ]),
        tip: "Agrega M.A.T.S. a tu pantalla de inicio para abrirla con un toque",
      },
    ],
  },
  {
    id: 'emergency',
    title: "SOS",
    icon: <AlertTriangle className="w-6 h-6" />,
    color: 'text-panic',
    steps: [
      {
        title: "Botón SOS",
        content: paragraphs([
          "Toca SOS, confirma y elige qué ayuda necesitas. Puedes agregar un mensaje o tu voz.",
          "Lo reciben quienes tienen la app abierta, y la guardia por correo. Después puedes avisar por WhatsApp a tus contactos.",
          "Si alguien pide ayuda, toca «Voy en camino» para avisarle que vas.",
        ]),
        tip: "M.A.T.S. no sustituye al 911: llama también si puedes",
        important: true,
      },
    ],
  },
  {
    id: 'transit',
    title: "Viajes",
    icon: <Car className="w-6 h-6" />,
    color: 'text-accent',
    steps: [
      {
        title: "Tránsito Seguro",
        content: paragraphs([
          "Toca «Nuevo Viaje», elige tu transporte, y escribe destino y hora estimada de llegada.",
          "Tu ubicación se comparte sólo durante el viaje. Mantén la app abierta.",
          "Al terminar toca «¡Ya llegué!». Si te atrasas 30 minutos, la app avisa.",
        ]),
        tip: "Comparte el enlace del viaje por WhatsApp con tu familia",
      },
    ],
  },
  {
    id: 'recursos',
    title: "RecurSOS",
    icon: <Shield className="w-6 h-6" />,
    color: 'text-primary',
    steps: [
      {
        title: "RecurSOS",
        content: paragraphs([
          "Ritmo de compresiones para RCP.",
          "Teléfonos de Protección Civil y Cruz Roja.",
          "Guías de primeros auxilios y seguridad.",
        ]),
      },
    ],
  },
  {
    id: 'finish',
    title: '¡Listo!',
    icon: <Check className="w-6 h-6" />,
    color: 'text-safe',
    steps: [
      {
        title: '✅ ¡Estás listo!',
        content: (
          <div className="space-y-4">
            <div className="text-center py-2">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-safe/20 flex items-center justify-center">
                <Check className="w-8 h-8 text-safe" />
              </div>
              <p className="font-medium">Ya conoces lo esencial de M.A.T.S.</p>
            </div>
            <div className="bg-muted rounded-lg p-3 text-sm">
              <p className="font-medium mb-2">Próximos pasos:</p>
              <ul className="text-xs space-y-1 list-disc list-inside text-muted-foreground">
                <li>Configura tus <strong>contactos de emergencia</strong></li>
                <li>Permite el uso de tu <strong>ubicación</strong></li>
                <li>Agrega tu <strong>información médica</strong></li>
              </ul>
            </div>
            
            {/* Community exclusivity note */}
            <div className="bg-warning/10 border border-warning/30 rounded-lg p-3 text-center">
              <Lock className="w-5 h-5 text-warning mx-auto mb-1" />
              <p className="text-xs font-medium text-warning">Comunidad cerrada - Solo por invitación</p>
            </div>
            
            {/* Disclaimer */}
            <div className="bg-muted/50 border border-border rounded-lg p-3">
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Importante:</strong> M.A.T.S. no se responsabiliza por el tipo, recursos ni efectividad de la respuesta a emergencias. Todo el apoyo es voluntario. Al usar esta app, aceptas la liberación de responsabilidad.
              </p>
            </div>
          </div>
        ),
      },
    ],
  },
];

interface ComprehensiveTutorialProps {
  onComplete: () => void;
  onClose?: () => void;
}

export const ComprehensiveTutorial: React.FC<ComprehensiveTutorialProps> = ({
  onComplete,
  onClose,
}) => {
  const [currentSection, setCurrentSection] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [showTableOfContents, setShowTableOfContents] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const section = TUTORIAL_SECTIONS[currentSection];
  const step = section?.steps[currentStep];
  const totalSteps = TUTORIAL_SECTIONS.reduce((acc, s) => acc + s.steps.length, 0);
  const currentTotalStep = TUTORIAL_SECTIONS.slice(0, currentSection).reduce((acc, s) => acc + s.steps.length, 0) + currentStep + 1;

  const isLastStep = currentSection === TUTORIAL_SECTIONS.length - 1 && 
                     currentStep === section.steps.length - 1;
  const isFirstStep = currentSection === 0 && currentStep === 0;

  const handleNext = useCallback(() => {
    if (currentStep < section.steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else if (currentSection < TUTORIAL_SECTIONS.length - 1) {
      setCurrentSection(prev => prev + 1);
      setCurrentStep(0);
    } else {
      // Last step - show disclaimer confirmation
      setShowDisclaimer(true);
    }
  }, [currentSection, currentStep, section?.steps.length]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    } else if (currentSection > 0) {
      const prevSectionIndex = currentSection - 1;
      setCurrentSection(prevSectionIndex);
      setCurrentStep(TUTORIAL_SECTIONS[prevSectionIndex].steps.length - 1);
    }
  }, [currentSection, currentStep]);

  const handleComplete = async () => {
    // Prevent multiple clicks
    if (isCompleting || isExiting) {
      diagLog.warn('Tutorial', 'handleComplete called while already completing', { isCompleting, isExiting });
      return;
    }
    
    diagLog.buttonClick('Acepto y continúo', 'Tutorial Disclaimer Modal');
    setIsCompleting(true);
    
    // Mark tutorial as completed
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('profiles')
          .update({ tutorial_disclaimer_accepted_at: new Date().toISOString() })
          .eq('id', user.id);
        
        if (error) {
          diagLog.error('Tutorial', 'Failed to save tutorial completion', { error: error.message });
        } else {
          diagLog.info('Tutorial', 'Tutorial completion saved to DB');
        }
      }
    } catch (error) {
      diagLog.error('Tutorial', 'Exception saving tutorial completion', { error: String(error) });
      // Continue anyway - don't block the user
    }

    toast.success('¡Bienvenido a M.A.T.S.!', {
      description: 'Ya estás listo para usar la aplicación',
    });

    // Start exit animation FIRST
    diagLog.info('Tutorial', 'Starting exit animation');
    setIsExiting(true);
    setShowDisclaimer(false);
    
    // Fire confetti ONCE after a small delay
    setTimeout(() => {
      diagLog.info('Tutorial', 'Firing confetti');
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.5 },
        zIndex: 99999,
      });
    }, 100);
    
    // Call onComplete after animation
    setTimeout(() => {
      diagLog.info('Tutorial', 'Calling onComplete callback');
      onComplete();
    }, 400);
  };

  const goToSection = (sectionIndex: number) => {
    diagLog.action('Tutorial', `Navigate to section ${sectionIndex}`, { sectionTitle: TUTORIAL_SECTIONS[sectionIndex]?.title });
    setCurrentSection(sectionIndex);
    setCurrentStep(0);
    setShowTableOfContents(false);
  };

  // Log when disclaimer modal opens
  useEffect(() => {
    if (showDisclaimer) {
      diagLog.dialogOpen('Tutorial Disclaimer');
    }
  }, [showDisclaimer]);

  // Log component mount
  useEffect(() => {
    diagLog.mount('ComprehensiveTutorial');
    return () => diagLog.unmount('ComprehensiveTutorial');
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, onClose]);

  if (!section || !step) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      className="fixed inset-0 z-[9999] bg-background flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <MatsLogo size={32} />
          <div>
            <h2 className="font-semibold text-sm">Tutorial</h2>
            <p className="text-xs text-muted-foreground">{currentTotalStep} de {totalSteps}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowTableOfContents(!showTableOfContents)}
            className="text-xs"
          >
            Índice
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-muted">
        <div 
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${(currentTotalStep / totalSteps) * 100}%` }}
        />
      </div>

      {/* Table of Contents Overlay */}
      <AnimatePresence>
        {showTableOfContents && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-16 left-0 right-0 bg-background border-b shadow-lg z-10 p-4 max-h-[60vh] overflow-y-auto"
          >
            <h3 className="font-semibold mb-3">Secciones</h3>
            <div className="space-y-2">
              {TUTORIAL_SECTIONS.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => goToSection(idx)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors",
                    idx === currentSection 
                      ? "bg-primary/10 border border-primary/30" 
                      : "bg-muted hover:bg-muted/80"
                  )}
                >
                  <span className={cn("flex-shrink-0", s.color)}>{s.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{s.title}</p>
                    <p className="text-xs text-muted-foreground">{s.steps.length} paso{s.steps.length > 1 ? 's' : ''}</p>
                  </div>
                  {idx < currentSection && (
                    <Check className="w-4 h-4 text-safe flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content with navigation inside */}
      <div className="flex-1 overflow-y-auto p-4 pb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentSection}-${currentStep}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="max-w-lg mx-auto"
          >
            {/* Section indicator */}
            <div className={cn("flex items-center gap-2 mb-4", section.color)}>
              {section.icon}
              <span className="text-sm font-medium">{section.title}</span>
            </div>

            {/* Step title */}
            <h3 className="text-xl font-bold mb-4">{step.title}</h3>

            {/* Step content */}
            <div className="text-sm leading-relaxed">
              {step.content}
            </div>

            {/* Tip */}
            {step.tip && (
              <div className="mt-4 bg-primary/5 border border-primary/20 rounded-lg p-3">
                <p className="text-xs text-primary">
                  💡 <strong>Tip:</strong> {step.tip}
                </p>
              </div>
            )}

            {/* Navigation buttons - inside content for visibility */}
            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex items-center justify-between gap-4">
                <Button
                  variant="outline"
                  onClick={handlePrev}
                  disabled={isFirstStep}
                  className="flex items-center gap-2 h-12 px-6"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span className="font-medium">Anterior</span>
                </Button>

                {/* Section dots */}
                <div className="flex items-center gap-2">
                  {TUTORIAL_SECTIONS.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => goToSection(idx)}
                      className={cn(
                        "w-3 h-3 rounded-full transition-all",
                        idx === currentSection 
                          ? "bg-primary w-6" 
                          : idx < currentSection 
                            ? "bg-safe" 
                            : "bg-muted-foreground/30"
                      )}
                    />
                  ))}
                </div>

                <Button
                  onClick={handleNext}
                  className="flex items-center gap-2 h-12 px-6"
                >
                  <span className="font-medium">{isLastStep ? 'Finalizar' : 'Siguiente'}</span>
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Disclaimer confirmation modal */}
      {showDisclaimer && (
        <div 
          className="fixed inset-0 z-[10000] bg-black/60 flex items-center justify-center p-4"
          onClick={(e) => {
            // Only close if clicking the backdrop, not the modal content
            if (e.target === e.currentTarget) {
              setShowDisclaimer(false);
            }
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-background rounded-xl p-6 max-w-md w-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-4">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold">Acepto los términos</h3>
            </div>
            
            <p className="text-sm text-muted-foreground mb-6 text-center">
              Al continuar, aceptas que M.A.T.S. es una comunidad de apoyo mutuo voluntario y que todo el soporte ofrecido es sin garantías de respuesta.
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 h-12"
                onClick={() => setShowDisclaimer(false)}
                disabled={isCompleting}
              >
                Volver
              </Button>
              <Button
                className="flex-1 h-12"
                onClick={handleComplete}
                disabled={isCompleting}
              >
                {isCompleting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Procesando...
                  </span>
                ) : (
                  'Acepto y continúo'
                )}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
