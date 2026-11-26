import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  EXPERIENCES, LIVE_EVENTS, SUBJECTS, learnExperience, liveExperience,
  type Experience, type Intensity, type SoundscapeId,
} from '../data/catalog';
import { ART } from '../data/art';
import { hypnogram } from '../lib/sleep';

export type Tier = 'none' | 'standard' | 'premium' | 'ultimate';

export interface CreatedExperience extends Experience { prompt: string; createdAt: string }

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  text: string;
  image?: string;
  experienceId?: string;
  vividness?: number;
  mood?: string;
  saved: boolean;
}

export interface Night {
  id: string;
  date: string; // ISO date of the morning
  experienceId: string;
  title: string;
  art: string;
  minutes: number; // simulated total sleep
  stages: number[]; // 0 awake, 1 REM, 2 light, 3 deep — one sample per 10 min
}

export interface LearnProgress { practised: number; mastered: number; sessions: number; lastPractised?: string }

export interface Tonight { experienceId: string; intensity: Intensity; soundscape: SoundscapeId }

export interface Prefs {
  wakeIfRestless: boolean;
  quietDuringDeep: boolean;
  audioFadeMinutes: number;
  volume: number;
}

export interface State {
  onboarded: boolean;
  paired: boolean;
  name: string;
  saved: string[];
  created: CreatedExperience[];
  journal: JournalEntry[];
  nights: Night[];
  learn: Record<string, LearnProgress>;
  learnStreak: number;
  lastLearnDay?: string;
  tier: Tier;
  ownsDevice: boolean;
  liveScheduled: string[];
  prefs: Prefs;
  tonight: Tonight | null;
  lastNightId?: string;
  recallDone?: string; // night id whose recall quiz was completed
}

const KEY = 'eight.state.v1';

export const initialState: State = {
  onboarded: false,
  paired: false,
  name: 'Alex',
  saved: [],
  created: [],
  journal: [],
  nights: [],
  learn: {},
  learnStreak: 0,
  tier: 'none',
  ownsDevice: false,
  liveScheduled: [],
  prefs: { wakeIfRestless: true, quietDuringDeep: true, audioFadeMinutes: 45, volume: 0.6 },
  tonight: null,
};

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return { ...initialState, ...parsed, prefs: { ...initialState.prefs, ...(parsed.prefs || {}) } };
  } catch {
    return initialState;
  }
}

export const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);

function isoDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

interface Ctx {
  state: State;
  set: (fn: (s: State) => State) => void;
  getExperience: (id: string) => Experience | undefined;
  toggleSave: (id: string) => void;
  isSaved: (id: string) => boolean;
  planTonight: (t: Tonight) => void;
  completeNight: (t?: Tonight) => Night | null;
  addJournal: (e: Omit<JournalEntry, 'id' | 'date'> & { date?: string }) => JournalEntry;
  updateJournal: (id: string, patch: Partial<JournalEntry>) => void;
  addCreated: (e: CreatedExperience) => void;
  recordPractice: (subjectId: string, correct: number, total: number) => void;
  populateSample: () => void;
  reset: () => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
}

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);
  const [toastMsg, setToast] = useState<string | null>(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  }, [state]);

  const set = useCallback((fn: (s: State) => State) => setState(fn), []);

  const toastTimer = useRef<number>();
  const toast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const getExperience = useCallback((id: string): Experience | undefined => {
    const base = EXPERIENCES.find((e) => e.id === id);
    if (base) return base;
    const created = state.created.find((e) => e.id === id);
    if (created) return created;
    if (id.startsWith('learn-')) {
      const s = SUBJECTS.find((x) => `learn-${x.id}` === id);
      return s && learnExperience(s);
    }
    if (id.startsWith('live-')) {
      const ev = LIVE_EVENTS.find((x) => `live-${x.id}` === id);
      return ev && liveExperience(ev);
    }
    return undefined;
  }, [state.created]);

  const value = useMemo<Ctx>(() => ({
    state,
    set,
    getExperience,
    toastMsg,
    toast,
    isSaved: (id) => state.saved.includes(id),
    toggleSave: (id) => {
      const was = state.saved.includes(id);
      setState((s) => ({ ...s, saved: was ? s.saved.filter((x) => x !== id) : [id, ...s.saved] }));
      toast(was ? 'Removed from My Nights' : 'Saved to My Nights');
    },
    planTonight: (t) => setState((s) => ({ ...s, tonight: t })),
    completeNight: (override) => {
      const t = override ?? state.tonight;
      const exp = t ? getExperience(t.experienceId) : undefined;
      if (!t || !exp) return null;
      const seed = Date.now() % 100000;
      const minutes = 440 + (seed % 55);
      const night: Night = {
        id: uid(), date: today(), experienceId: exp.id, title: exp.title, art: exp.art,
        minutes, stages: hypnogram(seed, minutes),
      };
      setState((s) => ({ ...s, tonight: t, nights: [night, ...s.nights.filter((n) => n.date !== night.date)], lastNightId: night.id }));
      return night;
    },
    addJournal: (e) => {
      const entry: JournalEntry = { id: uid(), date: e.date ?? today(), ...e };
      setState((s) => ({ ...s, journal: [entry, ...s.journal] }));
      return entry;
    },
    updateJournal: (id, patch) => setState((s) => ({ ...s, journal: s.journal.map((j) => (j.id === id ? { ...j, ...patch } : j)) })),
    addCreated: (e) => setState((s) => ({ ...s, created: [e, ...s.created.filter((c) => c.id !== e.id)] })),
    recordPractice: (subjectId, correct, total) => setState((s) => {
      const p = s.learn[subjectId] ?? { practised: 0, mastered: 0, sessions: 0 };
      const d = today();
      const yesterday = isoDaysAgo(1);
      const streak = s.lastLearnDay === d ? s.learnStreak : s.lastLearnDay === yesterday ? s.learnStreak + 1 : 1;
      return {
        ...s,
        learnStreak: streak,
        lastLearnDay: d,
        learn: { ...s.learn, [subjectId]: { practised: p.practised + total, mastered: Math.min(p.mastered + correct, 120), sessions: p.sessions + 1, lastPractised: d } },
      };
    }),
    populateSample: () => setState((s) => samplePopulate(s)),
    reset: () => {
      try { localStorage.removeItem(KEY); } catch { /* ignore */ }
      setState(initialState);
    },
  }), [state, set, getExperience, toast, toastMsg]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore outside provider');
  return ctx;
}

function samplePopulate(s: State): State {
  const picks = ['pandora', 'midnight-kyoto', 'infinite-ocean', 'learn-spanish', 'city-above-clouds', 'aurora-fjord', 'hogwarts', 'last-lighthouse', 'library-of-dreams', 'snow-cabin', 'interstellar', 'moon-lagoon'];
  const nights: Night[] = picks.map((id, i) => {
    const e = EXPERIENCES.find((x) => x.id === id) ?? learnExperience(SUBJECTS[0]);
    const seed = 1000 + i * 137;
    const minutes = 405 + ((seed * 7) % 80);
    return { id: `sample-${i}`, date: isoDaysAgo(i + 1), experienceId: e.id, title: e.title, art: e.art, minutes, stages: hypnogram(seed, minutes) };
  });
  const journal: JournalEntry[] = [
    { id: 'j1', date: isoDaysAgo(1), title: 'The glowing river', text: 'I was walking beside a river that lit up wherever I touched the water. There were tiny floating lights everywhere and I felt completely safe.', image: ART.replay_4, experienceId: 'pandora', vividness: 4, mood: 'Peaceful', saved: true },
    { id: 'j2', date: isoDaysAgo(2), title: 'Lanterns in the rain', text: 'A narrow street with paper lanterns. Someone was playing a slow piano somewhere I could not find. The rain was warm.', image: ART.replay_3, experienceId: 'midnight-kyoto', vividness: 3, mood: 'Nostalgic', saved: true },
    { id: 'j3', date: isoDaysAgo(3), title: 'A house where the sea met the sky', text: 'My grandmother’s house, but by the sea. The waves turned into clouds as they reached the window.', image: ART.replay_2, experienceId: 'infinite-ocean', vividness: 5, mood: 'Wondrous', saved: true },
  ];
  const created: CreatedExperience[] = s.created.length ? s.created : [{
    id: 'created-sample', title: 'The Garden in the Sky', kind: 'created', category: 'Created for you', art: ART.create_garden,
    tagline: 'Terraced gardens floating above a sea of cloud.', prompt: 'A peaceful futuristic city floating above the clouds, with beautiful gardens, warm rain and nobody else around.',
    description: 'You arrive on a terrace of wet stone as warm rain falls through the gardens. Waterfalls spill quietly into the clouds below and the whole city is yours alone.',
    duration: 90, intensity: 'gentle', soundscape: 'rain', tags: ['Created', 'Peaceful'], trailer: ['Made for you.'], createdAt: isoDaysAgo(4),
  }];
  return {
    ...s,
    onboarded: true,
    nights,
    journal: [...journal, ...s.journal.filter((j) => !['j1', 'j2', 'j3'].includes(j.id))],
    created,
    saved: Array.from(new Set([...s.saved, 'pandora', 'city-above-clouds', 'library-of-dreams', 'hogwarts', 'aurora-fjord'])),
    learn: {
      spanish: { practised: 64, mastered: 41, sessions: 12, lastPractised: isoDaysAgo(1) },
      japanese: { practised: 22, mastered: 11, sessions: 5, lastPractised: isoDaysAgo(2) },
      astronomy: { practised: 16, mastered: 12, sessions: 4, lastPractised: isoDaysAgo(3) },
      ...s.learn,
    },
    learnStreak: Math.max(s.learnStreak, 6),
    lastLearnDay: isoDaysAgo(1),
    lastNightId: nights[0].id,
  };
}
