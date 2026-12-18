import { useEffect, useRef, useCallback } from "react";

// A quiet music box in G, with filtered wind and a brighter closing variation.
export function useWinterAudio(enabled, finale) {
  const effects = useRef(null);
  useEffect(() => {
    if (!enabled || !window.AudioContext) return;
    const ctx = new AudioContext();
    const out = ctx.createGain();
    out.connect(ctx.destination);
    out.gain.value = 0;
    out.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 0.5);
    const resume = () => {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    };
    const visibility = () =>
      document.hidden ? ctx.suspend().catch(() => {}) : resume();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
    const wind = ctx.createBufferSource(),
      air = ctx.createBiquadFilter();
    wind.buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = wind.buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() - 0.5) * 0.15;
    air.frequency.value = 440;
    wind.loop = true;
    wind.connect(air).connect(out);
    wind.start();
    function ring(note, level, length, delay = 0) {
      const at = ctx.currentTime + delay;
      const tone = ctx.createOscillator(),
        volume = ctx.createGain();
      tone.frequency.value = 392 * 2 ** (note / 12);
      volume.gain.setValueAtTime(0, at);
      volume.gain.linearRampToValueAtTime(level, at + 0.018);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
      tone.connect(volume).connect(out);
      tone.start(at);
      tone.stop(at + length);
    }
    let tick = 0;
    const melody = [
      4,
      7,
      12,
      null,
      11,
      7,
      9,
      null,
      5,
      9,
      14,
      12,
      11,
      null,
      7,
      null,
      4,
      2,
      0,
      4,
      9,
      null,
      12,
      null,
      11,
      7,
      2,
      5,
      4,
      null,
      0,
      null,
    ];
    const beat = () => {
      if (ctx.state !== "running") return;
      const n = melody[tick % 32];
      if (tick % 4 === 0)
        ring([0, -5, -7, -5, -8, -7, -5, 0][(tick % 32) / 4] - 12, 0.12, 1.6);
      if (n !== null) {
        ring(n, 0.09, 1.3);
        ring(n + 12, 0.034, 0.56);
        if (finale) ring(n + 7, 0.05, 0.8, 0.11);
      }
      tick++;
    };
    const timer = setInterval(beat, finale ? 255 : 440);
    effects.current = () => {
      resume();
      ring(12, 0.17, 0.25);
      ring(19, 0.1, 0.35, 0.075);
    };
    return () => {
      effects.current = null;
      clearInterval(timer);
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
      document.removeEventListener("visibilitychange", visibility);
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      setTimeout(() => ctx.close().catch(() => {}), 220);
    };
  }, [enabled, finale]);
  return useCallback(() => effects.current?.(), []);
}
