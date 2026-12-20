import { useCallback, useEffect, useRef, useState } from 'react';

type Drive = -1 | 0 | 1;
type SceneAudio = { ctx: AudioContext; theme?: AudioBufferSourceNode; gain: GainNode; bus: GainNode };

const tune = [72, 0, 76, 79, 77, 0, 76, 74, 69, 0, 72, 76, 74, 0, 71, 0,
  72, 76, 79, 81, 79, 76, 74, 0, 77, 0, 76, 74, 72, 0, 0, 0];
const bass = [48, 48, 53, 55, 45, 48, 53, 55];
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
function themeLoop(ctx: AudioContext) {
  const rate = 22050, step = 0.31;
  const buffer = ctx.createBuffer(1, Math.round(tune.length * step * rate), rate);
  const out = buffer.getChannelData(0);
  function mallet(note: number, beat: number, seconds: number, gain: number, upper = true) {
    const at = Math.round(beat * step * rate), f = hz(note);
    for (let i = 0; i < seconds * rate && at + i < out.length; i++) {
      const t = i / rate, env = Math.min(1, t / .011) * Math.exp(-t * 11) * Math.min(1, (seconds - t) / .035);
      const tone = Math.sin(2 * Math.PI * f * t) + (upper ? .19 * Math.sin(4.06 * Math.PI * f * t) : 0);
      out[at + i] += gain * env * tone;
    }
  }
  tune.forEach((note, i) => { if (note) mallet(note, i, .29, .34); });
  bass.forEach((note, i) => { mallet(note, i * 4, .5, .39, false); mallet(note + 12, i * 4 + 2, .22, .18, false); });
  return buffer;
}
function tone(audio: SceneAudio, start: number, end: number, duration: number, delay = 0, volume = .042, type: OscillatorType = 'sine') {
  const { ctx, bus } = audio, at = ctx.currentTime + delay;
  const pitch = ctx.createOscillator(), amp = ctx.createGain();
  pitch.type = type;
  pitch.frequency.setValueAtTime(start, at);
  pitch.frequency.exponentialRampToValueAtTime(end, at + duration);
  amp.gain.setValueAtTime(.0001, at);
  amp.gain.exponentialRampToValueAtTime(volume, at + .025);
  amp.gain.exponentialRampToValueAtTime(.0001, at + duration);
  pitch.connect(amp); amp.connect(bus);
  pitch.onended = () => { pitch.disconnect(); amp.disconnect(); };
  pitch.start(at); pitch.stop(at + duration + .01);
}
export function useRescueAudio(enabled: boolean, listening: boolean, direction: Drive, complete: boolean) {
  const ref = useRef<SceneAudio>();
  const [music, setMusic] = useState(true);
  const [armed, setArmed] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const prev = useRef<Drive>(0);
  const activate = useCallback(() => {
    if (!enabled) return;
    try {
      let a = ref.current;
      if (!a) {
        const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        const ctx = new Ctor();
        const gain = ctx.createGain(), bus = ctx.createGain();
        gain.gain.value = 0; gain.connect(bus); bus.connect(ctx.destination);
        a = { ctx, gain, bus }; ref.current = a;
      }
      if (a.ctx.state === 'suspended') void a.ctx.resume().catch(() => {});
      setArmed(true);
    } catch { /* audio is optional, never block play */ }
  }, [enabled]);
  useEffect(() => {
    const read = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', read);
    return () => {
      document.removeEventListener('visibilitychange', read);
      const a = ref.current;
      ref.current = undefined;
      if (a) void a.ctx.close().catch(() => {});
    };
  }, []);
  useEffect(() => {
    const a = ref.current;
    if (!a || !armed) return;
    a.bus.gain.setTargetAtTime(enabled && visible ? 1 : 0, a.ctx.currentTime, .035);
    a.gain.gain.setTargetAtTime(listening ? .035 : .095, a.ctx.currentTime, .12);
  }, [enabled, armed, listening, visible]);
  useEffect(() => {
    const a = ref.current;
    if (!a || !armed || !enabled || !music || !visible || complete) return;
    const src = a.ctx.createBufferSource();
    src.buffer = themeLoop(a.ctx);
    src.loop = true;
    src.connect(a.gain); src.start();
    a.theme = src;
    return () => { src.stop(); src.disconnect(); if (a.theme === src) a.theme = undefined; };
  }, [armed, enabled, music, visible, complete]);
  useEffect(() => {
    const old = prev.current; prev.current = direction;
    const a = ref.current;
    if (!enabled || !visible || !a || complete || old === direction) return;
    if (direction === 1) tone(a, 65, 145, .37, 0, .065, 'triangle');
    if (direction === 0) tone(a, 310, 75, .20, 0, .045, 'triangle');
    if (direction === -1) {
      tone(a, 660, 645, .15);
      tone(a, 660, 645, .15, .21);
    }
  }, [direction, enabled, visible, complete]);
  useEffect(() => {
    const a = ref.current;
    if (!complete || !a || !enabled) return;
    [72, 76, 79, 84].forEach((note, i) => tone(a, hz(note), hz(note), .31, i * .11, .055, 'triangle'));
  }, [complete, enabled]);
  return { activate, music, toggleMusic: () => { activate(); setMusic(value => !value); } };
}
