// Web Audio's clock schedules beats independently of rendering delays.
export const RCP_BPM = 110;
export const RCP_BEAT_SECONDS = 60 / RCP_BPM;

export function scheduleRcpClick(context: AudioContext, time: number) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = 880;
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(0.45, time + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.065);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  oscillator.start(time);
  oscillator.stop(time + 0.07);
}

export function nextRcpBeat(time: number) {
  return time + RCP_BEAT_SECONDS;
}