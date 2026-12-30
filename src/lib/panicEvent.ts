import type { PanicType } from '@/types';

export interface PanicRequest {
  type: PanicType;
  lat: number;
  lng: number;
  message?: string;
  audioUrl?: string;
  audioDurationMs?: number;
}

/** Registro de una alerta SOS. La ubicación viaja en la alerta, no depende de un viaje activo. */
export function buildPanicEvent(userId: string, request: PanicRequest) {
  return {
    user_id: userId,
    panic_type: request.type,
    lat: request.lat,
    lng: request.lng,
    message: request.message || null,
    audio_url: request.audioUrl || null,
    audio_duration_ms: request.audioDurationMs || null,
    resolved: false,
  };
}
