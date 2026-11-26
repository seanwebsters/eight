import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Mic, MicOff, Moon, PenLine } from 'lucide-react';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { Emblem, Wordmark } from '../components/Logo';
import { Hypnogram, STAGE_COLORS } from '../components/Hypnogram';
import { SimTag } from '../components/Cards';
import { fmtDuration, stageTotals, STAGE_NAMES } from '../lib/sleep';
import { replayFor } from '../lib/create';
import { useDictation } from '../lib/useDictation';
import { SUBJECTS } from '../data/catalog';
import { Quiz } from './Learn';

const MOODS = ['Peaceful', 'Wondrous', 'Nostalgic', 'Joyful', 'Strange', 'Uneasy'];

/** Morning Replay poster: an artistic interpretation of the user's words, set like a film one-sheet. */
export function DreamPoster({ art, title, text, by, inspired, date, className = '' }: { art: string; title: string; text: string; by: string; inspired?: string; date: string; className?: string }) {
  return (
    <div className={`relative aspect-[2/3] overflow-hidden rounded-[18px] bg-night-900 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ${className}`}>
      <motion.img src={art} alt="Artistic interpretation of a dream description" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.15, filter: 'blur(14px)' }} animate={{ scale: 1, filter: 'blur(0px)' }} transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/95" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory/75">
        <span>EIGHT · Morning Replay</span><span>{date}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 text-center">
        <div className="text-[10px] font-medium uppercase tracking-[0.32em] text-champagne">A dream by {by}</div>
        <div className="mt-2 font-cormorant text-[40px] font-semibold leading-[0.95] text-ivory text-balance">{title}</div>
        <p className="mx-auto mt-3 line-clamp-3 max-w-[90%] text-[12px] italic leading-relaxed text-ivory/70">“{text}”</p>
        <div className="mx-auto mt-4 h-px w-12 bg-ivory/25" />
        <div className="mt-3 font-bebas text-[11px] leading-[1.35] tracking-[0.16em] text-ivory/55">
          {inspired && <>Inspired by {inspired} · </>}Directed by your memory · Artistic interpretation, not a recording
        </div>
      </div>
    </div>
  );
}

export default function Morning() {
  const { state, getExperience, addJournal, set, toast } = useStore();
  const nav = useNavigate();
  const night = state.nights.find((n) => n.id === state.lastNightId) ?? state.nights[0];
  const exp = night ? getExperience(night.experienceId) : undefined;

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
        <div className="flex flex-col items-center">
          <Emblem size={56} />
          <h1 className="mt-6 text-[26px] font-semibold tracking-[-0.025em]">No night to look back on yet.</h1>
          <p className="mt-2 text-ink">Choose an experience tonight and your morning will appear here.</p>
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
  const date = new Date(night.date + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  const makeReplay = () => {
    if (!text.trim()) return;
    if (dict.listening) dict.stop();
    setReplay('making');
    window.setTimeout(() => setReplay('done'), 3200);
    window.setTimeout(() => document.getElementById('replay')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };
  const save = (withImage: boolean) => {
    addJournal({ title: withImage ? art.title : 'Morning note', text: text.trim() || '(no recollection)', image: withImage ? art.art : undefined, experienceId: exp.id, vividness: vivid, mood: mood ?? undefined, saved: withImage });
    set((s) => ({ ...s, recallDone: night.id }));
    setSaved(true);
    toast(withImage ? 'Saved to your private dream library' : 'Journal entry saved');
  };

  return (
    <div>
      <section className="relative h-[58svh] min-h-[440px] overflow-hidden lg:h-[70vh]">
        <Img src={exp.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#E8D8C3]/20 via-transparent to-transparent mix-blend-soft-light" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-14 lg:pb-12">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
            <div className="text-[13px] font-medium text-champagne">Good morning, {state.name}</div>
            <h1 className="mt-2 max-w-3xl text-[38px] font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-[56px]">Where did you go last night?</h1>
            <Link to={`/experience/${exp.id}`} className="press mt-5 inline-flex items-center gap-3 rounded-[14px] bg-black/45 p-2 pr-4 backdrop-blur-xl">
              <Img src={exp.art} alt="" className="h-11 w-16 rounded-[9px] object-cover" />
              <span className="text-left"><span className="block text-[11px] text-ink">Last night</span><span className="block text-[14px] font-medium">{exp.title}</span></span>
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-16 lg:px-14">
        <div>
          <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Tell us what you remember</h2>
          <p className="mt-1 text-[14px] text-ink">A few words is enough. Type or dictate.</p>
          <div className="mt-4 rounded-[22px] bg-surface p-2 transition focus-within:ring-1 focus-within:ring-champagne/40">
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} aria-label="Describe what you remember"
              placeholder="I was walking beside a river that lit up wherever I touched the water…"
              className="w-full resize-none bg-transparent px-3.5 pt-3 text-[17px] leading-relaxed text-ivory outline-none placeholder:text-ink/55" />
            <div className="flex items-center justify-between px-1.5 pb-0.5">
              <button onClick={() => (dict.listening ? dict.stop() : dict.start())} disabled={!dict.supported}
                className={`flex h-10 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium transition disabled:opacity-40 ${dict.listening ? 'bg-[#ff453a] text-white' : 'bg-white/[0.08] text-ivory/85'}`}
                title={dict.supported ? 'Dictate' : 'Dictation is not supported in this browser'}>
                {dict.listening ? <><MicOff size={15} />Stop</> : <><Mic size={15} />{dict.supported ? 'Dictate' : 'Dictation unavailable'}</>}
              </button>
              <span className="pr-2 text-[12px] tabular-nums text-ink/70">{text.trim() ? text.trim().split(/\s+/).length : 0} words</span>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-[13px]"><span className="text-ink">Vividness</span><span>{['Faint', 'Hazy', 'Clear', 'Vivid', 'Lifelike'][vivid - 1]}</span></div>
              <div className="flex gap-1.5">{[1, 2, 3, 4, 5].map((v) => <button key={v} aria-label={`Vividness ${v}`} onClick={() => setVivid(v)} className={`h-2 flex-1 rounded-full transition ${v <= vivid ? 'bg-champagne' : 'bg-white/[0.1]'}`} />)}</div>
            </div>
            <div>
              <div className="mb-2 text-[13px] text-ink">How did it feel?</div>
              <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">{MOODS.map((m) => <button key={m} onClick={() => setMood(m)} className={`chip shrink-0 ${mood === m ? 'chip-active' : ''}`}>{m}</button>)}</div>
            </div>
            <div>
              <div className="mb-2 text-[13px] text-ink">Did {exp.title} find its way in?</div>
              <div className="flex flex-wrap gap-1.5">{['Yes', 'Partly', 'Not that I recall'].map((o) => <button key={o} onClick={() => setAppeared(o)} className={`chip ${appeared === o ? 'chip-active' : ''}`}>{o}</button>)}</div>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <button className="btn-primary sm:px-8" disabled={!text.trim() || replay === 'making'} onClick={makeReplay}>Create Morning Replay</button>
            <button className="btn-ghost" disabled={!text.trim() && !mood} onClick={() => save(false)}><PenLine size={15} />Save as journal note</button>
          </div>
          <p className="mt-3 text-[12px] text-ink">Morning Replay paints an artistic interpretation of your words. It is not a recording of your brain or your dream.</p>
        </div>

        <div id="replay" className="scroll-mt-24">
          <AnimatePresence mode="wait">
            {replay === 'idle' && (
              <motion.div key="idle" exit={{ opacity: 0 }} className="relative mx-auto aspect-[2/3] max-w-[360px] overflow-hidden rounded-[18px] bg-surface">
                <Img src={art.art} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 blur-xl" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                  <Wordmark size="sm" showBy={false} />
                  <div className="mt-5 font-cormorant text-[30px] font-semibold leading-tight">Your poster will appear here</div>
                  <p className="mt-2 text-[13px] text-ink">Describe your dream, then create your Morning Replay.</p>
                </div>
              </motion.div>
            )}
            {replay === 'making' && (
              <motion.div key="making" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative mx-auto aspect-[2/3] max-w-[360px] overflow-hidden rounded-[18px] bg-night-900">
                <motion.img src={art.art} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0, filter: 'blur(40px)', scale: 1.3 }} animate={{ opacity: 0.55, filter: 'blur(16px)', scale: 1.1 }} transition={{ duration: 3 }} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="pulse-soft"><Emblem size={48} /></div>
                  <div className="mt-6 text-[12px] font-medium uppercase tracking-[0.28em] text-ivory/80">Painting your recollection</div>
                </div>
              </motion.div>
            )}
            {replay === 'done' && (
              <motion.div key="done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', damping: 26, stiffness: 140 }} className="mx-auto max-w-[360px]">
                <DreamPoster art={art.art} title={art.title} text={text.trim()} by={state.name} inspired={exp.title} date={date} />
                <div className="mt-4 flex gap-2">
                  <button className="btn-primary flex-1" disabled={saved} onClick={() => save(true)}>{saved ? <><Check size={16} />Saved privately</> : 'Save to my dream library'}</button>
                  <button className="btn-icon" aria-label="Edit description" onClick={() => { setReplay('idle'); setSaved(false); }}><PenLine size={17} /></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {subject && (
        <section className="mx-auto mt-12 max-w-3xl px-5 sm:px-8">
          <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Morning recall · {subject.name}</h2>
          <div className="mt-4 rounded-[20px] bg-surface p-5">
            {!quizDone ? <Quiz subject={subject} count={3} title="Do you remember?" onDone={(c, t) => setQuizDone({ c, t })} /> : (
              <div className="py-4 text-center"><div className="text-[40px] font-semibold tabular-nums tracking-[-0.04em]">{quizDone.c}/{quizDone.t}</div><p className="mt-1 text-[14px] text-ink">Recalled this morning. Keep your streak going tonight.</p></div>
            )}
          </div>
        </section>
      )}

      <section className="mx-auto mt-14 max-w-6xl px-5 sm:px-8 lg:px-14">
        <div className="flex items-center justify-between"><h2 className="text-[19px] font-semibold tracking-[-0.02em]">Your night</h2><SimTag /></div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-left lg:max-w-xl">
          {[[fmtDuration(asleep), 'asleep'], [String(score), 'sleep score'], [bedtime, 'drifted off']].map(([v, l]) => (
            <div key={l}><div className="whitespace-nowrap text-[26px] font-semibold tabular-nums tracking-[-0.035em] sm:text-[32px]">{v}</div><div className="text-[12px] text-ink">{l}</div></div>
          ))}
        </div>
        <div className="mt-6 rounded-[20px] bg-surface p-4 sm:p-5"><Hypnogram stages={night.stages} start={bedtime} /></div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-ink">
          {STAGE_NAMES.map((n, i) => <span key={n} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: STAGE_COLORS[i] }} />{n} {fmtDuration(totals[i])}</span>)}
        </div>
        <p className="mt-3 text-[12px] text-ink/70">Generated for demonstration. EIGHT One takes no real measurements in this prototype.</p>
        <div className="mt-10 flex flex-col gap-2 sm:flex-row">
          <button className="btn-secondary sm:flex-1" onClick={() => nav('/nights')}>Open My Nights</button>
          <button className="btn-secondary sm:flex-1" onClick={() => nav('/')}><Moon size={16} />Plan tonight</button>
        </div>
      </section>
    </div>
  );
}
