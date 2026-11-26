import { useCallback, useRef, useState } from 'react';

type SR = { start: () => void; stop: () => void; continuous: boolean; interimResults: boolean; lang: string; onresult: (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void; onend: () => void; onerror: () => void };

/** Browser speech recognition, where available (Chrome, Safari). Fully on-device/browser — no API key. */
export function useDictation(onText: (t: string) => void) {
  const Ctor = (typeof window !== 'undefined' && ((window as unknown as { SpeechRecognition?: new () => SR }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition)) || null;
  const [listening, setListening] = useState(false);
  const ref = useRef<SR | null>(null);
  const start = useCallback(() => {
    if (!Ctor) return;
    const r = new Ctor();
    r.continuous = true;
    r.interimResults = false;
    r.lang = navigator.language || 'en-GB';
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim());
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    ref.current = r;
    r.start();
    setListening(true);
  }, [Ctor, onText]);
  const stop = useCallback(() => { ref.current?.stop(); setListening(false); }, []);
  return { supported: !!Ctor, listening, start, stop };
}
