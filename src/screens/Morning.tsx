import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookHeart, Check, Mic, MicOff, Moon, Sparkles, Wand2 } from 'lucide-react';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { Emblem } from '../components/Logo';
import { Hypnogram, STAGE_COLORS } from '../components/Hypnogram';
import { SimTag } from '../components/Cards';
import { fmtDuration, stageTotals, STAGE_NAMES } from '../lib/sleep';
import { replayFor } from '../lib/create';
import { useDictation } from '../lib/useDictation';
import { SUBJECTS } from '../data/catalog';
import { Quiz } from './Learn';

const MOODS = ['Peaceful', 'Wondrous', 'Nostalgic', 'Joyful', 'Strange', 'Uneasy'];

export default function Morning() {
  const { state, getExperience, addJournal, set, toast } = useStore();
  const nav = useNavigate();
  const night = state.nights.find((n) => n.id === state.lastNightId) ?? state.nights[0];
  const exp = night ? getExperience(night.experienceId) : undefined;

  const [remember, setRemember] = useState<string | null>(null);
  const [vivid, setVivid] = useState(3);
  const [mood, setMood] = useState<string | null>(null);
  const [appeared, setAppeared] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [replay, setReplay] = useState<'idle' | 'making' | 'done'>('idle');
  const [saved, setSaved] = useState(false);
  const [quizDone, setQuizDone] = useState<{ c: number; t: number } | null>(null);

  const onText = useCallback((t: string) => setText((x) => (x ? `${x} ${t}` : t)), []);
  const dict = useDictation(onText);
  const art = useMemo(() => replayFor(text || 'night'), [text]);

  if (!night || !exp) {
    return (
      <div className="grid min-h-[80vh] place-items-center px-6 text-center">
        <div>
          <Emblem size={56} glow />
          <h1 className="mt-6 font-display text-4xl">No night to look back on yet.</h1>
          <p className="mt-2 text-white/55">Choose an experience tonight and your morning will appear here.</p>
          <Link to="/" className="btn-primary mt-7">Find tonight’s experience</Link>
        </div>
      </div>
    );
  }

  const totals = stageTotals(night.stages);
  const asleep = night.minutes - totals[0];
  const score = Math.min(97, Math.round(62 + (totals[3] / night.minutes) * 80 + (totals[1] / night.minutes) * 40));
  const subject = exp.kind === 'learn' ? SUBJECTS.find((s) => `learn-${s.id}` === exp.id) : undefined;
  const bedtime = (() => { const m = 23 * 60 + 10 - (night.minutes - 470); const h = Math.floor((m + 1440) / 60) % 24; return `${String(h).padStart(2, '0')}:${String((m + 1440) % 60).padStart(2, '0')}`; })();

  const makeReplay = () => {
    if (!text.trim()) return;
    if (dict.listening) dict.stop();
    setReplay('making');
    window.setTimeout(() => setReplay('done'), 3200);
  };
  const save = (withImage: boolean) => {
    addJournal({ title: withImage ? art.title : 'Morning note', text: text.trim() || '(no recollection)', image: withImage ? art.art : undefined, experienceId: exp.id, vividness: vivid, mood: mood ?? undefined, saved: withImage });
    set((s) => ({ ...s, recallDone: night.id }));
    setSaved(true);
    toast(withImage ? 'Dream saved to your private collection' : 'Journal entry saved');
  };

  return (
    <div>
      <section className="relative h-[62svh] min-h-[440px] overflow-hidden lg:mx-8 lg:h-[52vh] lg:rounded-[28px] lg:hairline">
        <Img src={exp.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#f3c9a0]/25 via-[#c9a0d8]/10 to-night-950 mix-blend-normal" />
        <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-8 sm:px-8 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }}>
            <div className="eyebrow text-dawn/90">Good morning, {state.name}</div>
            <h1 className="mt-3 max-w-3xl font-display text-[36px] leading-[1.04] text-balance sm:text-6xl">Good morning. Where did you go last night?</h1>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:px-8 lg:grid-cols-[1.4fr_1fr] lg:px-8">
        {/* Sleep summary */}
        <div className="card p-5 sm:p-6 lg:row-span-2">
          <div className="flex items-center justify-between"><div className="text-[15px] font-medium">Your night</div><SimTag /></div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div><div className="whitespace-nowrap font-display text-[26px] leading-none sm:text-[34px]">{fmtDuration(asleep)}</div><div className="mt-1 text-xs text-white/45">asleep</div></div>
            <div><div className="whitespace-nowrap font-display text-[26px] leading-none sm:text-[34px]">{score}</div><div className="mt-1 text-xs text-white/45">sleep score</div></div>
            <div><div className="whitespace-nowrap font-display text-[26px] leading-none sm:text-[34px]">{bedtime}</div><div className="mt-1 text-xs text-white/45">fell asleep</div></div>
          </div>
          <div className="mt-7"><Hypnogram stages={night.stages} start={bedtime} /></div>
          <div className="mt-5 grid grid-cols-4 gap-2">
            {STAGE_NAMES.map((n, i) => (
              <div key={n} className="rounded-xl bg-white/[0.04] p-2.5">
                <div className="flex items-center gap-1.5 text-[11px] text-white/50"><span className="h-2 w-2 rounded-full" style={{ background: STAGE_COLORS[i] }} />{n}</div>
                <div className="mt-1 text-[14px] font-medium tabular-nums">{fmtDuration(totals[i])}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-white/40">Sleep data is generated for demonstration. EIGHT One does not take real measurements in this prototype.</p>
        </div>

        {/* Last night's experience */}
        <Link to={`/experience/${exp.id}`} className="group relative block min-h-[180px] overflow-hidden rounded-3xl hairline">
          <Img src={exp.art} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-transparent" />
          <div className="absolute bottom-0 p-5">
            <div className="eyebrow">Last night’s experience</div>
            <div className="mt-1 font-display text-3xl leading-tight">{exp.title}</div>
            <div className="mt-1 text-xs text-white/55">{exp.duration} min guided · cues simulated</div>
          </div>
        </Link>

        {/* Recall quiz for Learn nights */}
        {subject && (
          <div className="card p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[15px] font-medium"><Sparkles size={16} className="text-dawn" />Morning recall · {subject.name}</div>
            {!quizDone ? (
              <div className="mt-4"><Quiz subject={subject} count={3} title="Do you remember?" onDone={(c, t) => setQuizDone({ c, t })} /></div>
            ) : (
              <div className="mt-4 text-center">
                <div className="font-display text-5xl">{quizDone.c}/{quizDone.t}</div>
                <p className="mt-2 text-[13px] text-white/55">Recalled this morning. Keep your streak going tonight.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dream recall */}
      <section className="mx-auto mt-12 max-w-3xl px-5 sm:px-8">
        <div className="flex items-center gap-2 eyebrow"><BookHeart size={14} />Dream recall</div>
        <h2 className="mt-2 font-display text-4xl">What do you remember?</h2>

        <div className="mt-6 space-y-6">
          <div>
            <div className="mb-2 text-[14px] text-white/70">Do you remember dreaming?</div>
            <div className="flex gap-2">{['Yes, clearly', 'A little', 'Not really'].map((o) => <button key={o} onClick={() => setRemember(o)} className={`chip ${remember === o ? 'chip-active' : ''}`}>{o}</button>)}</div>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-[14px] text-white/70"><span>How vivid was it?</span><span className="text-white/45">{['Faint', 'Hazy', 'Clear', 'Vivid', 'Lifelike'][vivid - 1]}</span></div>
            <div className="flex gap-2">{[1, 2, 3, 4, 5].map((v) => <button key={v} aria-label={`Vividness ${v}`} onClick={() => setVivid(v)} className={`h-10 flex-1 rounded-xl transition ${v <= vivid ? 'bg-gradient-to-r from-lumen/60 to-white/80' : 'bg-white/[0.06]'}`} />)}</div>
          </div>
          <div>
            <div className="mb-2 text-[14px] text-white/70">How did it feel?</div>
            <div className="flex flex-wrap gap-2">{MOODS.map((m) => <button key={m} onClick={() => setMood(m)} className={`chip ${mood === m ? 'chip-active' : ''}`}>{m}</button>)}</div>
          </div>
          <div>
            <div className="mb-2 text-[14px] text-white/70">Did {exp.title} find its way in?</div>
            <div className="flex flex-wrap gap-2">{['Yes', 'Partly', 'Not that I recall'].map((o) => <button key={o} onClick={() => setAppeared(o)} className={`chip ${appeared === o ? 'chip-active' : ''}`}>{o}</button>)}</div>
          </div>

          <div>
            <div className="mb-2 text-[14px] text-white/70">Your dream journal</div>
            <div className="rounded-3xl bg-white/[0.05] p-1.5 hairline focus-within:ring-1 focus-within:ring-lumen/50">
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} aria-label="Describe what you remember"
                placeholder="I was walking beside a river that lit up wherever I touched the water…"
                className="w-full resize-none bg-transparent px-4 pt-3 text-[16px] leading-relaxed text-white placeholder:text-white/30 outline-none" />
              <div className="flex items-center justify-between px-2 pb-1.5">
                <button onClick={() => (dict.listening ? dict.stop() : dict.start())} disabled={!dict.supported}
                  className={`btn-ghost h-10 ${dict.listening ? 'bg-[#ff4d6d]/20 text-white' : ''}`} title={dict.supported ? 'Dictate' : 'Dictation is not supported in this browser'}>
                  {dict.listening ? <><MicOff size={16} />Stop</> : <><Mic size={16} />{dict.supported ? 'Dictate' : 'Dictation unavailable'}</>}
                </button>
                <span className="pr-3 text-xs text-white/35">{text.trim() ? text.trim().split(/\s+/).length : 0} words</span>
              </div>
            </div>
          </div>
        </div>

        {/* Morning Replay */}
        <div className="mt-8 overflow-hidden rounded-3xl bg-gradient-to-br from-[#221b4a] via-night-850 to-night-900 hairline">
          <AnimatePresence mode="wait">
            {replay === 'idle' && (
              <motion.div key="idle" exit={{ opacity: 0 }} className="p-6">
                <div className="flex items-center gap-2 eyebrow text-lumen"><Wand2 size={14} />Morning Replay</div>
                <h3 className="mt-2 font-display text-3xl">See your words, painted.</h3>
                <p className="mt-2 text-[14px] text-white/55">Morning Replay creates an artistic interpretation of your description. It is not a recording of your actual dream.</p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <button className="btn-primary flex-1" disabled={!text.trim()} onClick={makeReplay}><Wand2 size={16} />Create Morning Replay</button>
                  <button className="btn-secondary flex-1" disabled={!text.trim() && !mood} onClick={() => save(false)}>Save to journal only</button>
                </div>
                {!text.trim() && <p className="mt-3 text-xs text-white/40">Write or dictate a few words first.</p>}
              </motion.div>
            )}
            {replay === 'making' && (
              <motion.div key="making" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative grid aspect-[16/10] place-items-center">
                <motion.img src={art.art} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0, filter: 'blur(50px)', scale: 1.3 }} animate={{ opacity: 0.6, filter: 'blur(18px)', scale: 1.1 }} transition={{ duration: 3 }} />
                <div className="relative text-center">
                  <div className="pulse-soft mx-auto w-fit"><Emblem size={56} glow /></div>
                  <div className="mt-5 font-display text-2xl">Painting your recollection…</div>
                </div>
              </motion.div>
            )}
            {replay === 'done' && (
              <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
                <div className="relative aspect-[16/10] overflow-hidden">
                  <motion.img src={art.art} alt="Artistic interpretation of your dream description" className="absolute inset-0 h-full w-full object-cover" initial={{ filter: 'blur(16px)', scale: 1.12 }} animate={{ filter: 'blur(0px)', scale: 1 }} transition={{ duration: 2 }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-night-900 via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80 backdrop-blur">Artistic interpretation</div>
                </div>
                <div className="p-6">
                  <div className="eyebrow text-lumen">Morning Replay</div>
                  <h3 className="mt-1 font-display text-4xl">{art.title}</h3>
                  <p className="mt-3 font-display text-lg leading-relaxed text-white/70">“{text.trim()}”</p>
                  <p className="mt-4 rounded-2xl bg-white/[0.04] p-3 text-xs leading-relaxed text-white/50">This image is an artistic interpretation of your written description, drawn from a curated library. It is not a recording or reconstruction of your actual dream.</p>
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <button className="btn-primary flex-1" disabled={saved} onClick={() => save(true)}>{saved ? <><Check size={16} />Saved privately</> : 'Save to my dreams'}</button>
                    <button className="btn-secondary flex-1" onClick={() => setReplay('idle')}>Edit description</button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-10 flex flex-col gap-2 sm:flex-row">
          <button className="btn-secondary flex-1" onClick={() => nav('/nights')}>Open My Nights</button>
          <button className="btn-secondary flex-1" onClick={() => nav('/')}><Moon size={16} />Plan tonight</button>
        </div>
      </section>
    </div>
  );
}
