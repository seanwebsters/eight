import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Check, Moon, Pause, Play, RefreshCw, SlidersHorizontal, Sparkles, Wand2 } from 'lucide-react';
import { CREATE_CHOICES, generateExperience, type CreateOptions } from '../lib/create';
import { SOUNDSCAPES, INTENSITY_LABEL, type SoundscapeId } from '../data/catalog';
import { useStore, type CreatedExperience } from '../state/store';
import { Img } from '../components/Img';
import { Emblem } from '../components/Logo';
import { Pill } from '../components/Cards';
import { Range } from '../components/Toggle';
import { useAmbient } from '../lib/useAmbient';
import { ART } from '../data/art';

const EXAMPLES = [
  'I want to explore a peaceful futuristic city floating above the clouds, with beautiful gardens, warm rain and nobody else around.',
  'A glass palace at the bottom of a calm ocean, with silver fish and soft light from above.',
  'An overnight train through snowy mountains, a warm cabin and a sky full of stars.',
  'Lying in a meadow of fireflies beneath the northern lights, with someone I love.',
];

const STAGES = ['Reading your intention', 'Composing the world', 'Painting the light', 'Scoring the soundscape', 'Tuning it for sleep'];

export default function Create() {
  const [prompt, setPrompt] = useState('');
  const [opts, setOpts] = useState<CreateOptions>({ environment: 'Surprise me', mood: 'Serene', characters: 'Nobody else', adventure: 25, atmosphere: 'Warm rain', soundscape: 'auto' });
  const [refine, setRefine] = useState(false);
  const [phase, setPhase] = useState<'compose' | 'generating' | 'result'>('compose');
  const [stage, setStage] = useState(0);
  const [typed, setTyped] = useState('');
  const { addCreated, planTonight, set, toast, state } = useStore();
  const nav = useNavigate();
  const audio = useAmbient();

  const result = useMemo(() => generateExperience(prompt, opts), [prompt, opts]);
  const [savedId, setSavedId] = useState<string | null>(null);

  // typewriter placeholder
  useEffect(() => {
    if (prompt) return;
    const text = EXAMPLES[0];
    let i = 0;
    const t = window.setInterval(() => { i++; setTyped(text.slice(0, i)); if (i >= text.length) window.clearInterval(t); }, 28);
    return () => window.clearInterval(t);
  }, [prompt]);

  useEffect(() => {
    if (phase !== 'generating') return;
    setStage(0);
    const t = window.setInterval(() => setStage((s) => {
      if (s + 1 >= STAGES.length) { window.clearInterval(t); window.setTimeout(() => setPhase('result'), 700); return s; }
      return s + 1;
    }), 900);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => () => { if (audio.playing) audio.stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const go = () => {
    if (!prompt.trim()) setPrompt(EXAMPLES[0]);
    setSavedId(null);
    setPhase('generating');
    window.scrollTo({ top: 0 });
  };

  const toExperience = (): CreatedExperience => ({
    id: result.id, title: result.title, kind: 'created', category: 'Created for you', art: result.art,
    tagline: result.tagline, description: result.description, duration: result.duration, intensity: result.intensity,
    soundscape: result.soundscape, tags: ['Created', opts.mood, opts.atmosphere], trailer: [result.tagline, result.title + '.'],
    prompt: prompt.trim() || EXAMPLES[0], createdAt: new Date().toISOString().slice(0, 10),
  });

  const save = () => {
    const e = toExperience();
    addCreated(e);
    set((s) => ({ ...s, saved: s.saved.includes(e.id) ? s.saved : [e.id, ...s.saved] }));
    setSavedId(e.id);
    toast('Saved to your creations');
  };
  const tonight = () => {
    const e = toExperience();
    addCreated(e);
    audio.stop();
    planTonight({ experienceId: e.id, intensity: e.intensity, soundscape: e.soundscape });
    nav(`/tonight/${e.id}`);
  };

  const chipRow = (key: 'environment' | 'mood' | 'characters' | 'atmosphere', label: string) => (
    <div>
      <div className="eyebrow mb-2">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {CREATE_CHOICES[key].map((c) => (
          <button key={c} onClick={() => setOpts((o) => ({ ...o, [key]: c }))} className={`chip h-8 px-3.5 text-[12.5px] ${opts[key] === c ? 'chip-active' : ''}`}>{c}</button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-[100svh]">
      <AnimatePresence mode="wait">
        {phase === 'compose' && (
          <motion.div key="compose" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(10px)' }} transition={{ duration: 0.5 }}>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] overflow-hidden">
              <Img src={ART.create_garden} alt="" className="h-full w-full object-cover opacity-35 kenburns" />
              <div className="absolute inset-0 bg-gradient-to-b from-night-950/40 via-night-950/70 to-night-950" />
            </div>
            <div className="relative mx-auto max-w-3xl px-5 pt-[96px] sm:px-8 lg:pt-8">
              <Pill><Sparkles size={11} />EIGHT Create</Pill>
              <h1 className="mt-4 font-display text-[48px] leading-[0.98] text-balance sm:text-7xl">Describe your perfect dream.</h1>
              <p className="mt-3 max-w-lg text-[15px] text-white/60">Anywhere, any feeling. EIGHT will compose a world, a soundscape and a night around it.</p>

              <div className="mt-7 rounded-3xl bg-white/[0.06] p-1.5 backdrop-blur-xl hairline focus-within:ring-1 focus-within:ring-lumen/50">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={typed}
                  rows={4}
                  aria-label="Describe your dream"
                  className="w-full resize-none bg-transparent px-4 pt-3.5 text-[17px] leading-relaxed text-white placeholder:text-white/40 outline-none"
                />
                <div className="flex items-center justify-between gap-2 px-2 pb-1.5">
                  <button onClick={() => setRefine((r) => !r)} className={`btn-ghost h-10 ${refine ? 'bg-white/10 text-white' : ''}`}><SlidersHorizontal size={16} />Refine</button>
                  <button onClick={go} className="btn-primary h-11"><Wand2 size={17} />Create my dream</button>
                </div>
              </div>

              <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
                {EXAMPLES.slice(1).concat(EXAMPLES[0]).map((e) => (
                  <button key={e} onClick={() => setPrompt(e)} className="shrink-0 rounded-2xl bg-white/[0.04] px-3.5 py-2.5 text-left text-[12.5px] leading-snug text-white/60 hairline transition hover:bg-white/[0.08] hover:text-white sm:max-w-[300px] max-sm:w-[240px]">
                    “{e.length > 70 ? e.slice(0, 68) + '…' : e}”
                  </button>
                ))}
              </div>

              <AnimatePresence initial={false}>
                {refine && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="mt-6 space-y-5 rounded-3xl bg-white/[0.03] p-5 hairline">
                      {chipRow('environment', 'Environment')}
                      {chipRow('mood', 'Mood')}
                      {chipRow('characters', 'Characters')}
                      <div>
                        <div className="mb-3 flex justify-between"><span className="eyebrow">Adventure level</span><span className="text-xs text-white/60">{opts.adventure < 34 ? 'Restful' : opts.adventure < 67 ? 'Curious' : 'Adventurous'}</span></div>
                        <Range label="Adventure level" value={opts.adventure} onChange={(v) => setOpts((o) => ({ ...o, adventure: v }))} />
                      </div>
                      {chipRow('atmosphere', 'Visual atmosphere')}
                      <div>
                        <div className="eyebrow mb-2">Soundscape</div>
                        <div className="flex flex-wrap gap-1.5">
                          {(['auto', ...Object.keys(SOUNDSCAPES)] as (SoundscapeId | 'auto')[]).map((s) => (
                            <button key={s} onClick={() => setOpts((o) => ({ ...o, soundscape: s }))} className={`chip h-8 px-3.5 text-[12.5px] ${opts.soundscape === s ? 'chip-active' : ''}`}>{s === 'auto' ? 'Match my dream' : SOUNDSCAPES[s].name}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {state.created.length > 0 && (
                <div className="mt-12">
                  <div className="eyebrow mb-3">Your creations</div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {state.created.slice(0, 6).map((c) => (
                      <button key={c.id} onClick={() => nav(`/experience/${c.id}`)} className="group relative aspect-[4/3] overflow-hidden rounded-2xl text-left hairline">
                        <Img src={c.art} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-gradient-to-t from-night-950/95 to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3 font-display text-lg leading-tight">{c.title}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {phase === 'generating' && (
          <motion.div key="gen" className="fixed inset-0 z-[55] grid place-items-center bg-night-950" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <motion.img src={result.art} alt="" className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, filter: 'blur(60px) saturate(0.4)', scale: 1.3 }}
              animate={{ opacity: 0.25 + stage * 0.12, filter: `blur(${Math.max(0, 50 - stage * 12)}px) saturate(${0.4 + stage * 0.15})`, scale: 1.3 - stage * 0.05 }}
              transition={{ duration: 1.1, ease: 'easeOut' }} />
            <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-night-950/60" />
            {Array.from({ length: 24 }).map((_, i) => {
              const ang = (i / 24) * Math.PI * 2;
              return (
                <motion.span key={i} className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-white"
                  initial={{ x: Math.cos(ang) * 340, y: Math.sin(ang) * 340, opacity: 0 }}
                  animate={{ x: [Math.cos(ang) * 340, 0], y: [Math.sin(ang) * 340, 0], opacity: [0, 1, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, delay: (i % 8) * 0.3, ease: 'easeIn' }} />
              );
            })}
            <div className="relative text-center">
              <div className="pulse-soft mx-auto w-fit"><Emblem size={84} glow stroke={2.4} /></div>
              <div className="mt-10 h-8">
                <AnimatePresence mode="wait">
                  <motion.div key={stage} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="font-display text-[28px] italic">{STAGES[stage]}…</motion.div>
                </AnimatePresence>
              </div>
              <div className="mx-auto mt-6 flex w-48 gap-1.5">
                {STAGES.map((_, i) => <span key={i} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= stage ? 'bg-white' : 'bg-white/15'}`} />)}
              </div>
              <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-white/35">Simulated generation · curated artwork</p>
            </div>
          </motion.div>
        )}

        {phase === 'result' && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
            <section className="relative h-[70svh] min-h-[480px] overflow-hidden lg:mx-8 lg:h-[60vh] lg:rounded-[28px] lg:hairline">
              <motion.img src={result.art} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.15, filter: 'blur(14px)' }} animate={{ scale: 1.02, filter: 'blur(0px)' }} transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }} />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/20 to-night-950/30" />
              <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-8 lg:pb-12">
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1 }}>
                  <div className="flex flex-wrap gap-2"><Pill tone="light"><Sparkles size={10} />Created for you</Pill><Pill>{INTENSITY_LABEL[result.intensity]}</Pill></div>
                  <h1 className="mt-4 max-w-3xl font-display text-[50px] leading-[0.98] text-balance sm:text-7xl">{result.title}</h1>
                  <p className="mt-3 max-w-xl font-display text-xl italic text-white/70">“{result.tagline}”</p>
                </motion.div>
              </div>
            </section>
            <div className="mx-auto max-w-3xl px-5 sm:px-8 lg:mx-0 lg:px-8">
              <p className="text-[17px] leading-[1.65] text-white/80">{result.description}</p>
              <div className="mt-6 flex items-center gap-4 rounded-2xl bg-white/[0.05] p-4 hairline">
                <button onClick={() => (audio.current === result.soundscape ? audio.stop() : audio.play(result.soundscape))}
                  aria-label={audio.current === result.soundscape ? 'Stop soundscape preview' : 'Preview soundscape'}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-night-950">
                  {audio.current === result.soundscape ? <Pause size={18} className="fill-night-950" /> : <Play size={18} className="ml-0.5 fill-night-950" />}
                </button>
                <div className="flex-1">
                  <div className="eyebrow">Suggested soundscape</div>
                  <div className="text-[15px] font-medium">{SOUNDSCAPES[result.soundscape].name}</div>
                  <div className="text-xs text-white/50">{SOUNDSCAPES[result.soundscape].blurb} · {result.duration} min</div>
                </div>
                {audio.current === result.soundscape && <Bars />}
              </div>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button className="btn-primary flex-1" onClick={tonight}><Moon size={17} className="fill-night-950" />Experience tonight</button>
                <button className="btn-secondary flex-1" onClick={save} disabled={savedId === result.id}>
                  {savedId === result.id ? <><Check size={17} />Saved</> : <><Bookmark size={17} />Save</>}
                </button>
              </div>
              <div className="mt-3 flex justify-center gap-2">
                <button className="btn-ghost" onClick={() => { audio.stop(); setPhase('compose'); setRefine(true); }}><SlidersHorizontal size={15} />Refine</button>
                <button className="btn-ghost" onClick={() => { audio.stop(); setPrompt(''); setPhase('compose'); }}><RefreshCw size={15} />Create another</button>
              </div>
              <p className="mt-8 text-center text-xs text-white/35">This prototype composes experiences from a curated library of pre-generated artwork and writing. No AI service is called.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Bars() {
  return (
    <div className="flex h-6 items-end gap-[3px]" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <motion.span key={i} className="w-[3px] rounded-full bg-lumen" animate={{ height: ['30%', '100%', '45%', '80%', '30%'] }} transition={{ duration: 1.6 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }} />
      ))}
    </div>
  );
}
