import { useCallback, useEffect, useRef, useState } from 'react';
import { HeartPulse, Maximize, Minimize, Play, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { BackToHomeButton } from '@/components/BackToHomeButton';
import { RCP_BPM, RCP_BEAT_SECONDS, nextRcpBeat, scheduleRcpClick } from '@/lib/rcpMetronome';
import { cn } from '@/lib/utils';

export default function RcpRhythm({ onBack }: { onBack: () => void }) {
  const [running, setRunning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [beat, setBeat] = useState(false);
  const [vibrate, setVibrate] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');
  const contextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const frameRef = useRef<number | null>(null);
  const timesRef = useRef<number[]>([]);
  const vibrateRef = useRef(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const generationRef = useRef(0);
  const vibrationSupported = typeof navigator.vibrate === 'function';

  const stop = useCallback(() => {
    generationRef.current += 1;
    if (timerRef.current !== null) clearInterval(timerRef.current);
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    timerRef.current = null;
    frameRef.current = null;
    timesRef.current = [];
    const context = contextRef.current;
    contextRef.current = null;
    if (context) void context.close().catch(() => {});
    navigator.vibrate?.(0);
    setRunning(false);
    setStarting(false);
    setBeat(false);
  }, []);

  useEffect(() => {
    const visibility = () => {
      if (document.hidden) {
        stop();
        setError('Ritmo detenido al salir de la app. Pulsa Iniciar para continuar.');
      }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => { document.removeEventListener('visibilitychange', visibility); stop(); };
  }, [stop]);

  const start = async () => {
    if (contextRef.current) return;
    setError('');
    setStarting(true);
    const generation = ++generationRef.current;
    try {
      const AudioConstructor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioConstructor) throw new Error('unsupported');
      const context = new AudioConstructor();
      contextRef.current = context;
      await context.resume();
      if (generation !== generationRef.current) return;
      if (context.state !== 'running') throw new Error('suspended');
      let nextTime = context.currentTime + 0.05;
      let lastTime = -1;
      const schedule = () => {
        // Never burst missed beats after a stalled browser.
        if (nextTime < context.currentTime) nextTime = context.currentTime + 0.02;
        while (nextTime < context.currentTime + 0.12) {
          scheduleRcpClick(context, nextTime);
          timesRef.current.push(nextTime);
          nextTime = nextRcpBeat(nextTime);
        }
      };
      const draw = () => {
        if (contextRef.current !== context) return;
        while (timesRef.current.length && timesRef.current[0] <= context.currentTime) {
          lastTime = timesRef.current.shift() ?? -1;
          if (vibrateRef.current && context.currentTime - lastTime < 0.1) navigator.vibrate?.(60);
        }
        setBeat(lastTime >= 0 && context.currentTime - lastTime < Math.min(0.14, RCP_BEAT_SECONDS));
        frameRef.current = requestAnimationFrame(draw);
      };
      context.onstatechange = () => {
        if (contextRef.current === context && context.state !== 'running') {
          stop();
          setError('El sonido se interrumpió. Pulsa Iniciar para continuar.');
        }
      };
      schedule();
      timerRef.current = setInterval(schedule, 25);
      frameRef.current = requestAnimationFrame(draw);
      setRunning(true);
      setStarting(false);
    } catch {
      if (generation !== generationRef.current) return;
      stop();
      setError('No se pudo iniciar el sonido. Inténtalo de nuevo y revisa el volumen del dispositivo.');
    }
  };

  const toggleExpanded = async () => {
    if (expanded) {
      if (document.fullscreenElement === shellRef.current) await document.exitFullscreen().catch(() => {});
      setExpanded(false);
    } else {
      setExpanded(true);
      await shellRef.current?.requestFullscreen?.().catch(() => {});
    }
  };
  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setExpanded(false); };
    const fullScreen = () => { if (!document.fullscreenElement) setExpanded(false); };
    document.addEventListener('keydown', escape);
    document.addEventListener('fullscreenchange', fullScreen);
    return () => { document.removeEventListener('keydown', escape); document.removeEventListener('fullscreenchange', fullScreen); };
  }, []);

  return (
    <div ref={shellRef} className={cn('flex flex-col bg-background text-foreground overflow-y-auto h-full', expanded && 'fixed inset-0 z-[2147483647] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]')}>
      <header className="flex items-center gap-3 p-4">
        <BackToHomeButton onClick={() => { stop(); onBack(); }} />
        <h1 className="text-xl font-bold min-w-0">Ritmo de compresiones</h1>
      </header>
      <div className="mx-auto w-full max-w-lg flex-1 px-5 pb-6 flex flex-col items-center gap-5">
        <p className="text-center text-lg">RCP en adultos · <strong>100–120 compresiones por minuto</strong></p>
        <div className={cn('w-48 h-48 shrink-0 rounded-full border-4 flex flex-col items-center justify-center', beat ? 'border-destructive bg-destructive text-destructive-foreground' : 'border-destructive bg-background text-foreground')} aria-hidden="true">
          <HeartPulse className="h-10 w-10 mb-1" />
          <span className="text-6xl font-bold tabular-nums">{RCP_BPM}</span>
          <span className="text-base font-semibold">por minuto</span>
        </div>
        <p className="sr-only">{RCP_BPM} compresiones por minuto</p>
        <div className="grid grid-cols-2 gap-3 w-full">
          <Button className="h-16 text-xl" variant="secondary" onClick={() => void start()} disabled={running || starting}><Play />{starting ? 'Iniciando…' : 'Iniciar'}</Button>
          <Button className="h-16 text-xl" variant="destructive" onClick={stop} disabled={!running && !starting}><Square />Detener</Button>
        </div>
        <p role="status" className="text-lg font-semibold text-center">{running ? 'Metrónomo activo' : 'Metrónomo detenido'}</p>
        {error && <p role="alert" className="text-destructive text-center font-semibold">{error}</p>}
        <div className="flex items-center justify-between w-full gap-4 border-y border-border py-4">
          <label htmlFor="rcp-vibrate" className="text-lg">Vibrar al ritmo{!vibrationSupported && <span className="block text-sm text-muted-foreground">No disponible en este dispositivo</span>}</label>
          <Switch id="rcp-vibrate" checked={vibrate} disabled={!vibrationSupported} onCheckedChange={(value) => { setVibrate(value); vibrateRef.current = value; if (!value) navigator.vibrate?.(0); }} />
        </div>
        <Button variant="outline" className="w-full min-h-12 whitespace-normal text-base" onClick={() => void toggleExpanded()}>{expanded ? <Minimize /> : <Maximize />}{expanded ? 'Salir de pantalla completa' : 'Ritmo en pantalla completa'}</Button>
        <p className="text-base text-center font-semibold">Solo marca el ritmo. No sustituye la capacitación.</p>
        <p className="text-sm text-muted-foreground text-center">Fuente: <a className="underline" href="https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-CA-Circular-250620.pdf" target="_blank" rel="noopener noreferrer">American Heart Association, 2025 · Paro cardíaco en adultos</a></p>
      </div>
    </div>
  );
}