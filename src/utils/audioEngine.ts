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
  | 'announce'
  | 'drive'
  | 'shutter';

let audioCtx: AudioContext | null = null;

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
      // Authentic Korean 119 emergency siren wail (2.6s)
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, now);

      const points: [number, number][] = [
        [0, 610],
        [0.42, 1020],
        [0.84, 590],
        [1.26, 1020],
        [1.68, 590],
        [2.1, 1020],
        [2.52, 600],
      ];
      osc.frequency.setValueAtTime(points[0][1], now);
      osc2.frequency.setValueAtTime(points[0][1] * 0.5, now);
      for (let i = 1; i < points.length; i++) {
        osc.frequency.linearRampToValueAtTime(points[i][1], now + points[i][0]);
        osc2.frequency.linearRampToValueAtTime(points[i][1] * 0.5, now + points[i][0]);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.08);
      gain.gain.setValueAtTime(0.11, now + 2.35);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 2.65);
      osc2.stop(now + 2.65);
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

    case 'announce': {
      // Crisp 119 PA megaphone chime ("Ding-Dong-Daeng!" + speaker mic click)
      const chimeNotes = [659.25, 523.25, 783.99];
      chimeNotes.forEach((freq, i) => {
        const t = now + i * 0.13;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.35);
      });
      break;
    }

    case 'drive': {
      // Realistic friendly fire truck / ambulance engine rev-up + smooth moving rumble (2.4s)
      const dur = 2.4;
      const eng = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      eng.type = 'sawtooth';
      sub.type = 'triangle';
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(220, now);
      filt.frequency.linearRampToValueAtTime(520, now + 0.75);
      filt.frequency.linearRampToValueAtTime(340, now + 1.5);
      filt.frequency.linearRampToValueAtTime(480, now + 2.0);
      filt.frequency.linearRampToValueAtTime(200, now + dur);

      eng.frequency.setValueAtTime(62, now);
      eng.frequency.exponentialRampToValueAtTime(145, now + 0.7);
      eng.frequency.exponentialRampToValueAtTime(102, now + 1.15);
      eng.frequency.exponentialRampToValueAtTime(158, now + 1.85);
      eng.frequency.exponentialRampToValueAtTime(74, now + dur);

      sub.frequency.setValueAtTime(31, now);
      sub.frequency.exponentialRampToValueAtTime(72, now + 0.7);
      sub.frequency.exponentialRampToValueAtTime(52, now + 1.15);
      sub.frequency.exponentialRampToValueAtTime(78, now + 1.85);
      sub.frequency.exponentialRampToValueAtTime(38, now + dur);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.14);
      gain.gain.setValueAtTime(0.13, now + dur - 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      eng.connect(filt);
      sub.connect(filt);
      filt.connect(gain);
      gain.connect(ctx.destination);
      eng.start(now);
      sub.start(now);
      eng.stop(now + dur + 0.05);
      sub.stop(now + dur + 0.05);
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

export interface SpeakOptions {
  slow?: boolean;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakEnglish(
  text: string,
  options: SpeakOptions = {}
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onEnd?.();
      resolve();
      return;
    }

    window.speechSynthesis.cancel();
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
