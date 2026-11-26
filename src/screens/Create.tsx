import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Bookmark, Check, ChevronDown, Pause, Play, RotateCcw } from 'lucide-react';
import { CREATE_CHOICES, generateExperience, type CreateOptions } from '../lib/create';
import { SOUNDSCAPES, INTENSITY_LABEL, type SoundscapeId } from '../data/catalog';
import { useStore, type CreatedExperience } from '../state/store';
import { Img } from '../components/Img';
import { Emblem } from '../components/Logo';
import { Range } from '../components/Toggle';
import { TitleTreatment } from '../components/TitleTreatment';
import { useAmbient } from '../lib/useAmbient';
import { ART } from '../data/art';

const INSPIRATION = [
  { art: ART.create_garden, label: 'Gardens in the sky', text: 'A peaceful city floating above the clouds, with hanging gardens, warm rain and nobody else around.', env: 'Sky' },
  { art: ART.create_palace, label: 'Beneath the sea', text: 'A glass palace at the bottom of a calm ocean, silver fish drifting past glowing windows.', env: 'Ocean' },
  { art: ART.create_train, label: 'A night train', text: 'A vintage sleeper train crossing snowy mountains under a sky full of stars.', env: 'Snow' },
  { art: ART.create_monastery, label: 'Above the clouds', text: 'A monastery on a mountain peak above the clouds at first light, prayer flags moving slowly.', env: 'Mountains' },
  { art: ART.create_meadow, label: 'Firefly meadow', text: 'Lying in a meadow of fireflies beneath the northern lights, with someone I love.', env: 'Forest' },
  { art: ART.create_crystal, label: 'Crystal hollow', text: 'A forest of glowing crystals beside a still violet pool, completely silent.', env: 'Forest' },
];

const STAGES = ['Reading your words', 'Finding the light', 'Composing the score', 'Preparing your night'];

export default function Create() {
  const [prompt, setPrompt] = useState('');
  const [opts, setOpts] = useState<CreateOptions>({ environment: 'Surprise me', mood: 'Serene', characters: 'Nobody else', adventure: 25, atmosphere: 'Warm rain', soundscape: 'auto' });
  const [more, setMore] = useState(false);
  const [phase, setPhase] = useState<'compose' | 'generating' | 'result'>('compose');
  const [stage, setStage] = useState(0);
  const [savedId, setSavedId] = useState<string | null>(null);
  const { addCreated, planTonight, set, toast, state } = useStore();
  const nav = useNavigate();
  const audio = useAmbient();
  const ta = useRef<HTMLTextAreaElement>(null);

  const result = useMemo(() => generateExperience(prompt, opts), [prompt, opts]);
  const asExperience = (): CreatedExperience => ({
    id: result.id, title: result.title, kind: 'created', category: 'Created for you', art: result.art,
    tagline: result.tagline, description: result.description, duration: result.duration, intensity: result.intensity,
    soundscape: result.soundscape, tags: ['Created', opts.mood, opts.atmosphere], trailer: [result.tagline, result.title + '.'],
    prompt: prompt.trim(), createdAt: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (phase !== 'generating') return;
    setStage(0);
    const t = window.setInterval(() => setStage((s) => {
      if (s + 1 >= STAGES.length) { window.clearInterval(t); window.setTimeout(() => setPhase('result'), 900); return s; }
      return s + 1;
    }), 1050);
    return () => window.clearInterval(t);
  }, [phase]);
  useEffect(() => () => { if (audio.playing) audio.stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const go = () => {
    if (!prompt.trim()) setPrompt(INSPIRATION[0].text);
    setSavedId(null);
    setPhase('generating');
    window.scrollTo({ top: 0 });
  };
  const save = () => {
    const e = asExperience();
    addCreated(e);
    set((s) => ({ ...s, saved: s.saved.includes(e.id) ? s.saved : [e.id, ...s.saved] }));
    setSavedId(e.id);
    toast('Saved to My Nights');
  };
  const tonight = () => {
    const e = asExperience();
    addCreated(e);
    audio.stop();
    planTonight({ experienceId: e.id, intensity: e.intensity, soundscape: e.soundscape });
    nav(`/tonight/${e.id}`);
  };

  const chips = (key: 'environment' | 'mood' | 'characters', label: string) => (
    <div>
      <div className="mb-2 eyebrow">{label}</div>
      <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {CREATE_CHOICES[key].map((c) => <button key={c} onClick={() => setOpts((o) => ({ ...o, [key]: c }))} className={`chip shrink-0 ${opts[key] === c ? 'chip-active' : ''}`}>{c}</button>)}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-[100svh]">
      <AnimatePresence mode="wait">
        {phase === 'compose' && (
          <motion.div key="compose" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
            className="mx-auto max-w-3xl px-5 pt-[calc(env(safe-area-inset-top)+92px)] sm:px-8 lg:pt-[128px]">
            <div className="flex items-center gap-2 text-[12px] font-medium text-champagne"><Emblem size={14} />EIGHT Create</div>
            <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-0.035em] text-balance sm:text-[48px]">Where would you like to go tonight?</h1>

            <div className="mt-7 rounded-[24px] bg-surface p-2 transition focus-within:ring-1 focus-within:ring-champagne/40">
              <textarea ref={ta} value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} aria-label="Describe where you would like to go"
                placeholder="Somewhere warm and quiet. A city above the clouds, gardens everywhere, soft rain, nobody else…"
                className="w-full resize-none bg-transparent px-3.5 pt-3 text-[17px] leading-relaxed text-ivory outline-none placeholder:text-ink/60" />
              <div className="flex items-center justify-between px-1.5 pb-0.5">
                <span className="pl-2 text-[12px] text-ink/70">{prompt.trim() ? `${prompt.trim().split(/\s+/).length} words` : 'Describe it in your own words'}</span>
                <button onClick={go} aria-label="Create my dream" className="press grid h-11 w-11 place-items-center rounded-full bg-champagne text-black disabled:opacity-40"><ArrowUp size={20} strokeWidth={2.4} /></button>
              </div>
            </div>

            <div className="mt-8 mb-3 eyebrow">Inspiration</div>
            <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
              {INSPIRATION.map((it) => {
                const on = prompt === it.text;
                return (
                  <button key={it.label} onClick={() => { setPrompt(it.text); setOpts((o) => ({ ...o, environment: it.env })); ta.current?.focus(); }}
                    className={`press group relative aspect-[4/5] w-[42vw] shrink-0 snap-start overflow-hidden rounded-[16px] text-left sm:w-auto sm:aspect-[4/3] ${on ? 'ring-2 ring-champagne' : ''}`}>
                    <Img src={it.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 right-3 text-[14px] font-medium leading-tight">{it.label}</span>
                    {on && <span className="absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full bg-champagne text-black"><Check size={13} strokeWidth={3} /></span>}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 mb-2 eyebrow">Atmosphere</div>
            <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
              {CREATE_CHOICES.atmosphere.map((c) => <button key={c} onClick={() => setOpts((o) => ({ ...o, atmosphere: c }))} className={`chip shrink-0 ${opts.atmosphere === c ? 'chip-active' : ''}`}>{c}</button>)}
            </div>

            <button onClick={() => setMore((m) => !m)} className="mt-6 flex items-center gap-1.5 text-[14px] font-medium text-ink hover:text-ivory">
              More direction <ChevronDown size={16} className={`transition ${more ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence initial={false}>
              {more && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 260 }} className="overflow-hidden">
                  <div className="space-y-6 pt-5">
                    {chips('environment', 'Environment')}
                    {chips('mood', 'Mood')}
                    {chips('characters', 'Company')}
                    <div>
                      <div className="mb-3 flex justify-between"><span className="eyebrow">Adventure</span><span className="text-[12px] text-ink">{opts.adventure < 34 ? 'Restful' : opts.adventure < 67 ? 'Curious' : 'Adventurous'}</span></div>
                      <Range label="Adventure level" value={opts.adventure} onChange={(v) => setOpts((o) => ({ ...o, adventure: v }))} />
                    </div>
                    <div>
                      <div className="mb-2 eyebrow">Soundscape</div>
                      <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
                        {(['auto', ...Object.keys(SOUNDSCAPES)] as (SoundscapeId | 'auto')[]).map((s) => (
                          <button key={s} onClick={() => setOpts((o) => ({ ...o, soundscape: s }))} className={`chip shrink-0 ${opts.soundscape === s ? 'chip-active' : ''}`}>{s === 'auto' ? 'Match my dream' : SOUNDSCAPES[s].name}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button onClick={go} className="btn-primary mt-9 w-full sm:w-auto sm:px-9">Create my dream</button>

            {state.created.length > 0 && (
              <div className="mt-14">
                <div className="mb-3 text-[19px] font-semibold tracking-[-0.02em]">Your creations</div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {state.created.slice(0, 6).map((c) => (
                    <button key={c.id} onClick={() => nav(`/experience/${c.id}`)} className="press group text-left">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-surface"><Img src={c.art} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>
                      <div className="mt-2 truncate text-[14px] font-medium">{c.title}</div>
                      <div className="text-[12px] text-ink">Created {c.createdAt}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {phase === 'generating' && (
          <motion.div key="gen" className="fixed inset-0 z-[55] bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <motion.img src={result.art} alt="" className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, filter: 'blur(60px) saturate(0)', scale: 1.25 }}
              animate={{ opacity: 0.15 + stage * 0.18, filter: `blur(${Math.max(4, 48 - stage * 14)}px) saturate(${stage * 0.3})`, scale: 1.25 - stage * 0.05 }}
              transition={{ duration: 1.2, ease: 'easeOut' }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/70" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
              <div className="pulse-soft"><Emblem size={56} /></div>
              <div className="mt-10 h-6">
                <AnimatePresence mode="wait">
                  <motion.div key={stage} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.4 }} className="text-[13px] font-medium uppercase tracking-[0.28em] text-ivory/80">{STAGES[stage]}</motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-6 h-[2px] w-40 overflow-hidden rounded-full bg-white/10">
                <motion.div className="h-full bg-champagne" initial={{ width: 0 }} animate={{ width: `${((stage + 1) / STAGES.length) * 100}%` }} transition={{ duration: 1, ease: 'easeOut' }} />
              </div>
              <p className="absolute bottom-[calc(env(safe-area-inset-bottom)+28px)] text-[11px] text-ink/70">Simulated · composed from a curated library of original artwork</p>
            </div>
          </motion.div>
        )}

        {phase === 'result' && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
            <section className="relative h-[68svh] min-h-[500px] overflow-hidden lg:h-[84vh]">
              <motion.img src={result.art} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.15, filter: 'blur(12px)' }} animate={{ scale: 1.02, filter: 'blur(0px)' }} transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/30" />
              <div className="absolute inset-0 hidden bg-gradient-to-r from-black/70 to-transparent lg:block" />
              <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-14 lg:pb-14">
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0, duration: 0.8 }} className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne">An EIGHT dream, made for {state.name}</motion.div>
                <motion.div initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 1.5, duration: 1.1, ease: [0.22, 1, 0.36, 1] }} className="max-w-3xl">
                  <TitleTreatment e={{ ...asExperience() }} size="xl" />
                </motion.div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.3, duration: 0.8 }} className="mt-4 flex flex-wrap gap-1.5">
                  <span className="tag">{result.duration} min</span><span className="tag">{INTENSITY_LABEL[result.intensity]}</span><span className="tag">{opts.atmosphere}</span><span className="tag">{opts.mood}</span>
                </motion.div>
              </div>
            </section>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.8, duration: 0.8 }} className="mx-auto max-w-3xl px-5 sm:px-8 lg:mx-0 lg:px-14">
              <p className="text-[17px] leading-[1.6] text-ivory/85">{result.description}</p>
              <div className="mt-6 flex items-center gap-4 rounded-[18px] bg-surface p-3.5">
                <button onClick={() => (audio.current === result.soundscape ? audio.stop() : audio.play(result.soundscape))}
                  aria-label={audio.current === result.soundscape ? 'Stop soundscape preview' : 'Preview soundscape'}
                  className="press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ivory text-black">
                  {audio.current === result.soundscape ? <Pause size={17} className="fill-black" /> : <Play size={17} className="ml-0.5 fill-black" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] text-ink">Suggested atmosphere</div>
                  <div className="text-[15px] font-medium">{SOUNDSCAPES[result.soundscape].name}</div>
                </div>
                {audio.current === result.soundscape && <Bars />}
              </div>
              <div className="mt-5 flex gap-2.5">
                <button className="btn-primary flex-1 sm:flex-none sm:px-8" onClick={tonight}><Play size={16} className="fill-black" />Experience tonight</button>
                <button className="btn-icon" onClick={save} disabled={savedId === result.id} aria-label="Save">
                  {savedId === result.id ? <Check size={18} className="text-champagne" /> : <Bookmark size={18} />}
                </button>
                <button className="btn-icon" onClick={() => { audio.stop(); setPhase('compose'); }} aria-label="Start again"><RotateCcw size={17} /></button>
              </div>
              <p className="mt-8 text-[12px] text-ink">Composed from a curated library of original artwork and writing. No AI service is called in this prototype.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Bars() {
  return (
    <div className="flex h-5 items-end gap-[3px]" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <motion.span key={i} className="w-[3px] rounded-full bg-champagne" animate={{ height: ['30%', '100%', '45%', '80%', '30%'] }} transition={{ duration: 1.6 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }} />
      ))}
    </div>
  );
}
