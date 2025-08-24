import React, { createContext, useContext, useMemo, useRef, useState } from 'react';

const AudioCtx = createContext(null);

function createOscillatorSfx(audioCtx, type='square', duration=0.1, frequency=220) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.value = 0.0;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  return { osc, gain, duration };
}

// PUBLIC_INTERFACE
export function AudioProvider({ children, muted = false }) {
  /**
   * Provides audio control and basic SFX/music synthesis.
   * Note: in browsers, audio must start after user interaction.
   */
  const [isMuted, setIsMuted] = useState(muted);
  const ctxRef = useRef(null);
  const musicRef = useRef(null);

  const api = useMemo(() => ({
    ensureCtx() {
      if (!ctxRef.current) {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctxRef.current = new AC();
      }
      return ctxRef.current;
    },
    setMuted(m) {
      setIsMuted(m);
      if (m && musicRef.current) {
        try { musicRef.current.stop(0); } catch {}
        musicRef.current = null;
      }
    },
    playMusic(name, { loop = true, volume = 0.3 } = {}) {
      if (isMuted) return;
      const ctx = api.ensureCtx();
      // simple drone
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const gain = ctx.createGain();
      gain.gain.value = volume;
      osc.frequency.value = 55; // low spooky tone
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      if (!loop) {
        osc.stop(ctx.currentTime + 5);
      }
      musicRef.current = osc;
    },
    playSfx(name, { volume = 0.4 } = {}) {
      if (isMuted) return;
      const ctx = api.ensureCtx();
      let def = null;
      if (name === 'step') def = createOscillatorSfx(ctx, 'square', 0.05, 140);
      else if (name === 'pickup') def = createOscillatorSfx(ctx, 'triangle', 0.2, 440);
      else if (name === 'heal') def = createOscillatorSfx(ctx, 'sine', 0.3, 520);
      else if (name === 'paper') def = createOscillatorSfx(ctx, 'triangle', 0.12, 360);
      else if (name === 'key') def = createOscillatorSfx(ctx, 'square', 0.12, 660);
      else def = createOscillatorSfx(ctx, 'sine', 0.1, 220);

      def.gain.gain.setValueAtTime(0, ctx.currentTime);
      def.gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.02);
      def.gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + def.duration);
      def.osc.start();
      def.osc.stop(ctx.currentTime + def.duration + 0.05);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [isMuted]);

  return (
    <AudioCtx.Provider value={api}>
      {children}
    </AudioCtx.Provider>
  );
}

// PUBLIC_INTERFACE
export function useAudio() {
  /** Use the audio API from context. */
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error('useAudio() must be used within <AudioProvider>');
  return ctx;
}
