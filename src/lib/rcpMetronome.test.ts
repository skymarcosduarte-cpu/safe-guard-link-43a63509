import { describe, expect, it, vi } from 'vitest';
import { RCP_BPM, RCP_BEAT_SECONDS, nextRcpBeat, scheduleRcpClick } from './rcpMetronome';

describe('RCP rhythm', () => {
  it('keeps 110 compressions per minute within the 100–120 guideline range', () => {
    expect(RCP_BPM).toBe(110);
    expect(RCP_BPM).toBeGreaterThanOrEqual(100);
    expect(RCP_BPM).toBeLessThanOrEqual(120);
    expect(RCP_BEAT_SECONDS * 110).toBeCloseTo(60, 10);
    let time = 0;
    for (let i = 0; i < 110; i++) time = nextRcpBeat(time);
    expect(time).toBeCloseTo(60, 10);
  });
  it('schedules short audible clicks on the audio clock and disconnects them', () => {
    const oscillator = { frequency: { value: 0 }, connect: vi.fn(), disconnect: vi.fn(), start: vi.fn(), stop: vi.fn(), onended: () => {} };
    const gain = { gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn(), disconnect: vi.fn() };
    const context = { createOscillator: () => oscillator, createGain: () => gain, destination: {} };
    scheduleRcpClick(context as unknown as AudioContext, 4);
    expect(oscillator.start).toHaveBeenCalledWith(4);
    expect(oscillator.stop).toHaveBeenCalledWith(4.07);
    expect(gain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0.45, 4.004);
    oscillator.onended();
    expect(oscillator.disconnect).toHaveBeenCalledOnce();
    expect(gain.disconnect).toHaveBeenCalledOnce();
  });
});