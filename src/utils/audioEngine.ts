// Web Speech API (English TTS & STT) + Procedural Web Audio API Sound Effects

export type SfxType =
  | 'walk'
  | 'chime'
  | 'siren'
  | 'horn'
  | 'water'
  | 'door'
  | 'heartbeat'
  | 'bell'
  | 'jump'
  | 'pop'
  | 'ladder'
  | 'radio'
  | 'shutter';

export const SIREN_DURATION_MS = 7200;

let audioCtx: AudioContext | null = null;
let stopPlayingSiren: (() => void) | null = null;

export function stopSiren(): void {
  stopPlayingSiren?.();
  stopPlayingSiren = null;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSfx(type: SfxType, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  switch (type) {
    case 'chime': {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.16, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.3);
      });
      break;
    }

    case 'walk': {
      [0, 0.16, 0.32, 0.48].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i % 2 === 0 ? 190 : 230, now + offset);
        osc.frequency.exponentialRampToValueAtTime(90, now + offset + 0.08);
        gain.gain.setValueAtTime(0.12, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.1);
      });
      break;
    }

    case 'siren': {
      stopSiren();
      const duration = SIREN_DURATION_MS / 1000;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, now);
      filter.Q.value = 0.45;

      // A slow wail with rounded rises and falls, rather than a short alarm chirp.
      const sweep = Float32Array.from({ length: 145 }, (_, i) => {
        const t = duration * i / 144;
        return 480 + 450 * (1 - Math.cos(2 * Math.PI * t / 2.4)) / 2;
      });
      osc.frequency.setValueCurveAtTime(sweep, now, duration);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.28);
      gain.gain.setValueAtTime(0.075, now + duration - 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      const stopEarly = () => {
        const stopAt = ctx.currentTime;
        gain.gain.cancelScheduledValues(stopAt);
        gain.gain.setTargetAtTime(0.001, stopAt, 0.02);
        osc.stop(stopAt + 0.08);
      };
      stopPlayingSiren = stopEarly;
      osc.onended = () => {
        if (stopPlayingSiren === stopEarly) stopPlayingSiren = null;
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + duration);
      break;
    }

    case 'horn': {
      [0, 0.28].forEach((offset) => {
        [277.18, 349.23].forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1100, now + offset);
          osc.frequency.setValueAtTime(freq, now + offset);
          gain.gain.setValueAtTime(0.001, now + offset);
          gain.gain.linearRampToValueAtTime(0.09, now + offset + 0.02);
          gain.gain.setValueAtTime(0.09, now + offset + 0.18);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.23);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.25);
        });
      });
      break;
    }

    case 'water': {
      const bufferSize = Math.floor(ctx.sampleRate * 1.1);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.5;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.linearRampToValueAtTime(2200, now + 0.4);
      filter.frequency.linearRampToValueAtTime(1300, now + 1.0);
      filter.Q.setValueAtTime(1.5, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.12);
      gain.gain.setValueAtTime(0.16, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 1.12);
      break;
    }

    case 'door': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.16);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      break;
    }

    case 'heartbeat': {
      [0, 0.22, 0.72, 0.94].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i % 2 === 0 ? 105 : 88, now + offset);
        osc.frequency.exponentialRampToValueAtTime(48, now + offset + 0.14);
        gain.gain.setValueAtTime(0.24, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.18);
      });
      break;
    }

    case 'bell': {
      [0, 0.14, 0.28].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1180, now + offset);
        gain.gain.setValueAtTime(0.13, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.36);
      });
      break;
    }

    case 'jump': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.2);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      break;
    }

    case 'ladder': {
      [0, 0.15, 0.3, 0.45, 0.6].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340 + i * 75, now + offset);
        gain.gain.setValueAtTime(0.12, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.15);
      });
      break;
    }

    case 'radio': {
      [0, 0.12].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i === 0 ? 1400 : 1850, now + offset);
        gain.gain.setValueAtTime(0.06, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.09);
      });
      break;
    }

    case 'shutter': {
      // Gentle 3-second rolling garage shutter motor hum + soft mechanical ticks
      const duration = 2.95;
      const motorOsc = ctx.createOscillator();
      const motorGain = ctx.createGain();
      const motorFilter = ctx.createBiquadFilter();
      motorOsc.type = 'sawtooth';
      motorOsc.frequency.setValueAtTime(86, now);
      motorOsc.frequency.linearRampToValueAtTime(102, now + 0.4);
      motorOsc.frequency.setValueAtTime(98, now + duration - 0.35);
      motorOsc.frequency.linearRampToValueAtTime(72, now + duration);

      motorFilter.type = 'lowpass';
      motorFilter.frequency.setValueAtTime(240, now);

      motorGain.gain.setValueAtTime(0.001, now);
      motorGain.gain.linearRampToValueAtTime(0.065, now + 0.18);
      motorGain.gain.setValueAtTime(0.055, now + duration - 0.3);
      motorGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      motorOsc.connect(motorFilter);
      motorFilter.connect(motorGain);
      motorGain.connect(ctx.destination);
      motorOsc.start(now);
      motorOsc.stop(now + duration + 0.05);

      // Soft rhythmic shutter slat clicks over ~2.8 seconds
      for (let i = 0; i < 14; i++) {
        const t = now + 0.12 + i * 0.19;
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(210 + (i % 2) * 35, t);
        clickOsc.frequency.exponentialRampToValueAtTime(95, t + 0.045);
        clickGain.gain.setValueAtTime(0.035, t);
        clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        clickOsc.connect(clickGain);
        clickGain.connect(ctx.destination);
        clickOsc.start(t);
        clickOsc.stop(t + 0.055);
      }
      break;
    }

    case 'pop':
    default: {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
      break;
    }
  }
}

// Pick the warmest, clearest child-friendly English voice
function selectEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredKeywords = [
    'Google US English',
    'Aria',
    'Jenny',
    'Ana',
    'Samantha',
    'Zira',
    'Natural',
  ];

  for (const kw of preferredKeywords) {
    const found = voices.find(
      (v) => v.lang.toLowerCase().startsWith('en') && v.name.includes(kw)
    );
    if (found) return found;
  }

  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  );
}

let stopActiveSpeechClip: (() => void) | null = null;

export interface SpeakOptions {
  clip?: string;
  slow?: boolean;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function stopSpeaking(): void {
  stopActiveSpeechClip?.();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakEnglish(
  text: string,
  options: SpeakOptions = {}
): Promise<void> {
  stopSpeaking();
  if (options.clip && typeof Audio !== 'undefined') {
    return new Promise((resolve) => {
      const audio = new Audio(options.clip);
      audio.playbackRate = options.slow ? 0.84 : 1;
      let settled = false;
      const clear = () => {
        if (settled) return false;
        settled = true;
        if (stopActiveSpeechClip === stop) stopActiveSpeechClip = null;
        audio.onplaying = audio.onended = audio.onerror = null;
        return true;
      };
      const done = () => {
        if (!clear()) return;
        options.onEnd?.();
        resolve();
      };
      const stop = () => {
        audio.pause();
        done();
      };
      const fallback = () => {
        if (!clear()) return;
        audio.pause();
        void speakEnglish(text, { ...options, clip: undefined }).then(resolve);
      };
      stopActiveSpeechClip = stop;
      audio.onplaying = () => options.onStart?.();
      audio.onended = done;
      audio.onerror = fallback;
      void audio.play().catch(fallback);
    });
  }
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onEnd?.();
      resolve();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = options.slow ? 0.8 : 0.95;
    utterance.pitch = options.pitch ?? 1.15; // Friendly upbeat kid-friendly tone
    utterance.volume = 1;

    const voice = selectEnglishVoice();
    if (voice) {
      utterance.voice = voice;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      options.onEnd?.();
      resolve();
    };

    utterance.onstart = () => {
      options.onStart?.();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    window.speechSynthesis.speak(utterance);

    // Safety timeout in case a browser swallows onend
    setTimeout(finish, Math.max(3500, text.length * 110));
  });
}

// Speech Recognition wrapper
interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: { transcript: string; confidence: number };
    };
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((e: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onresult: ((e: BrowserSpeechRecognitionEvent) => void) | null;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function createEnglishRecognizer(): BrowserSpeechRecognition | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;
  return recognition;
}
