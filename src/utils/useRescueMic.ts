import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserSpeechRecognition, createEnglishRecognizer } from './audioEngine';

type MicStatus = 'off' | 'starting' | 'listening' | 'reconnecting';

export function useRescueMic(onSpeech: (alternatives: string[]) => void, onPause: () => void) {
  const [status, setStatus] = useState<MicStatus>('off');
  const [error, setError] = useState('');
  const active = useRef(false);
  const current = useRef<BrowserSpeechRecognition | null>(null);
  const timer = useRef<number | undefined>();
  const stop = useCallback(() => {
    active.current = false;
    window.clearTimeout(timer.current);
    const recognizer = current.current;
    current.current = null;
    try { recognizer?.abort(); } catch { /* already closed */ }
  }, []);

  const mute = useCallback(() => {
    stop();
    setStatus('off');
    onPause();
  }, [stop, onPause]);

  const start = useCallback(() => {
    if (active.current) return;
    setError('');
    active.current = true;
    let shortSessions = 0;
    const fail = (message: string) => {
      mute();
      setError(message);
    };
    const connect = () => {
      if (!active.current || document.hidden) { mute(); return; }
      const recognizer = createEnglishRecognizer();
      if (!recognizer) { fail('Voice isn’t supported here. Try Chrome or type a command.'); return; }
      recognizer.continuous = true;
      recognizer.interimResults = false;
      current.current = recognizer;
      let started = 0;
      let delivered = 0;
      recognizer.onstart = () => {
        if (current.current !== recognizer) return;
        started = Date.now();
        setStatus('listening');
      };
      recognizer.onresult = (event) => {
        if (current.current !== recognizer) return;
        for (let i = Math.max(delivered, event.resultIndex); i < event.results.length; i++) {
          const result = event.results[i];
          if (!result.isFinal) continue;
          delivered = i + 1;
          const alternatives = Array.from({ length: 3 }, (_, n) => result[n]?.transcript).filter(Boolean);
          if (alternatives.length) onSpeech(alternatives);
        }
      };
      recognizer.onerror = ({ error: code }) => {
        if (current.current !== recognizer || code === 'no-speech') return;
        if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(code)) {
          fail('Microphone unavailable. Allow mic access or type a command.');
        } else {
          fail('Voice connection stopped. Tap the mic to retry or type a command.');
        }
      };
      recognizer.onend = () => {
        if (current.current !== recognizer || !active.current) return;
        current.current = null;
        shortSessions = !started || Date.now() - started < 650 ? shortSessions + 1 : 0;
        if (shortSessions >= 3) {
          fail('Voice couldn’t stay on. Tap the mic to retry or type a command.');
          return;
        }
        setStatus('reconnecting');
        timer.current = window.setTimeout(connect, 320);
      };
      try { recognizer.start(); }
      catch { fail('Couldn’t start the mic. Tap again or type a command.'); }
    };
    setStatus('starting');
    connect();
  }, [mute, onSpeech]);

  useEffect(() => {
    const hide = () => { if (document.hidden) mute(); };
    const pagehide = () => mute();
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', pagehide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', pagehide);
      stop();
    };
  }, [mute, stop]);
  return { status, error, start, mute };
}
