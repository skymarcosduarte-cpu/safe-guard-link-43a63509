const PANIC_LABELS: Record<string, { label: string; emoji: string }> = {
  AMBULANCIA_PROPIA: { label: 'Ambulancia', emoji: '🚑' },
  AMBULANCIA_TERCERO: { label: 'Ambulancia para otra persona', emoji: '🚑' },
  BOMBEROS: { label: 'Bomberos', emoji: '🚒' },
  PATRULLA: { label: 'Policía', emoji: '🚔' },
  PROTECCION_CIVIL: { label: 'Protección Civil', emoji: '🆘' },
  GRUA: { label: 'Grúa', emoji: '🚚' },
  MECANICO: { label: 'Mecánico', emoji: '🔧' },
};

export const getPanicLabel = (type: string) =>
  PANIC_LABELS[type] ?? { label: 'Emergencia', emoji: '🆘' };

export const openDirections = (lat: number, lng: number) =>
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`, '_blank', 'noopener,noreferrer');

export const openInMaps = (lat: number, lng: number) =>
  window.open(`https://maps.google.com/?q=${lat},${lng}`, '_blank', 'noopener,noreferrer');
