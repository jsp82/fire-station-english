import { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserSpeechRecognition, createEnglishRecognizer } from './audioEngine';
import { makeRescueSpeechHandler } from './rescueDriving';

type MicStatus = 'off' | 'starting' | 'listening';

export function useRescueMic(onSpeech: (alternatives: string[]) => void, onPause: () => void, onEarlyStop: (text: string) => void) {
  const [status, setStatus] = useState<MicStatus>('off');
  const [error, setError] = useState('');
  const current = useRef<BrowserSpeechRecognition | null>(null);
  const timer = useRef<number | undefined>();
  const release = useCallback(() => {
    window.clearTimeout(timer.current);
    const recognizer = current.current;
    current.current = null;
    try { recognizer?.abort(); } catch { /* already closed */ }
  }, []);

  const mute = useCallback(() => {
    release();
    setStatus('off');
  }, [release]);

  const start = useCallback(() => {
    if (current.current || document.hidden) return;
    setError('');
    const recognizer = createEnglishRecognizer();
    if (!recognizer) {
      setError('Voice isn’t supported here. Try Chrome or type a command.');
      return;
    }
    current.current = recognizer;
    recognizer.continuous = false;
    recognizer.interimResults = true;
    const timeout = (message: string, ms: number) => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (current.current !== recognizer) return;
        mute();
        setError(message);
      }, ms);
    };
    const acceptSpeech = makeRescueSpeechHandler(
      alternatives => { onSpeech(alternatives); mute(); },
      text => { onEarlyStop(text); mute(); },
    );
    recognizer.onstart = () => {
      if (current.current !== recognizer) return;
      setStatus('listening');
      timeout('No command heard. Tap the mic to try again.', 8500);
    };
    recognizer.onresult = event => {
      if (current.current === recognizer) acceptSpeech(event);
    };
    recognizer.onerror = ({ error: code }) => {
      if (current.current !== recognizer) return;
      mute();
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(code)) {
        setError('Microphone unavailable. Allow mic access or type a command.');
      } else if (code === 'no-speech') {
        setError('No voice heard. Tap to try again.');
      } else {
        setError('Voice connection stopped. Tap to retry or type a command.');
      }
    };
    recognizer.onend = () => {
      if (current.current !== recognizer) return;
      current.current = null;
      window.clearTimeout(timer.current);
      setStatus('off');
    };
    setStatus('starting');
    timeout('The microphone didn’t open. Tap to retry or type a command.', 12000);
    try { recognizer.start(); }
    catch { mute(); setError('Couldn’t start the mic. Tap again or type a command.'); }
  }, [mute, onSpeech, onEarlyStop]);

  useEffect(() => {
    const pagehide = () => { mute(); onPause(); };
    const hide = () => { if (document.hidden) pagehide(); };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', pagehide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', pagehide);
      release();
    };
  }, [mute, onPause, release]);
  return { status, error, start, mute };
}
