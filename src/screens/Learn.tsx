import { useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Moon, Play, Sun } from 'lucide-react';
import { SUBJECTS, learnExperience, type Subject } from '../data/catalog';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { TitleTreatment } from '../components/TitleTreatment';
import { hash } from '../lib/sleep';

export function Ring({ value, size = 56, stroke = 4, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(245,239,230,0.14)" strokeWidth={stroke} fill="none" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} stroke="#E8D8C3" strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(1, value)) }} transition={{ duration: 1.2, ease: 'easeOut' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-xs font-medium">{children}</div>
    </div>
  );
}

const GOAL = 60;

export function ScienceNote() {
  return (
    <div className="grid gap-px overflow-hidden rounded-[20px] bg-white/[0.06] sm:grid-cols-2">
      <div className="bg-night-900 p-5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-champagne">What EIGHT Learn does</div>
        <p className="mt-2 text-[14px] leading-relaxed text-ivory/80">Sleep is thought to help consolidate memories formed while awake. Research into cueing during sleep (targeted memory reactivation) suggests it may strengthen recently practised material. Every session here reinforces what you studied that evening.</p>
      </div>
      <div className="bg-night-900 p-5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">What it doesn’t claim</div>
        <p className="mt-2 text-[14px] leading-relaxed text-ink">Acquiring entirely new knowledge while asleep remains unproven. EIGHT never teaches you something you haven’t first studied awake, and overnight sessions in this prototype are simulated.</p>
      </div>
    </div>
  );
}

export default function Learn() {
  const { state } = useStore();
  const featured = SUBJECTS[0];
  const total = Object.values(state.learn).reduce((a, p) => a + p.mastered, 0);
  const sessions = Object.values(state.learn).reduce((a, p) => a + p.sessions, 0);
  return (
    <div>
      <section className="relative h-[64svh] min-h-[480px] overflow-hidden lg:h-[78vh]">
        <Img src={featured.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/40" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-black/70 to-transparent lg:block" />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-14 lg:pb-14">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne">EIGHT Learn</div>
          <div className="mt-3 max-w-2xl"><TitleTreatment e={learnExperience(featured)} size="xl" /></div>
          <p className="mt-3 max-w-md text-[15px] text-ivory/80">Five minutes of Spanish in a Barcelona evening. Reinforced, gently, while you sleep.</p>
          <div className="mt-5 flex gap-2.5">
            <Link to={`/learn/${featured.id}`} className="btn-primary flex-1 sm:flex-none sm:px-8"><Play size={16} className="fill-black" />Begin tonight’s lesson</Link>
          </div>
        </div>
      </section>

      <div className="px-5 sm:px-8 lg:px-14">
        <div className="mt-6 flex divide-x divide-white/[0.08] text-center lg:max-w-xl">
          {[[state.learnStreak, 'night streak'], [total, 'phrases kept'], [sessions, 'sessions']].map(([v, l]) => (
            <div key={l as string} className="flex-1 px-2"><div className="text-[26px] font-semibold tabular-nums tracking-[-0.03em]">{v}</div><div className="text-[12px] text-ink">{l}</div></div>
          ))}
        </div>

        <h2 className="mt-10 text-[19px] font-semibold tracking-[-0.02em]">Languages</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SUBJECTS.filter((s) => s.kind === 'language').map((s) => <SubjectCard key={s.id} s={s} />)}
        </div>
        <h2 className="mt-10 text-[19px] font-semibold tracking-[-0.02em]">Worlds of knowledge</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SUBJECTS.filter((s) => s.kind === 'knowledge').map((s) => <SubjectCard key={s.id} s={s} tall />)}
        </div>

        <h2 className="mt-12 text-[19px] font-semibold tracking-[-0.02em]">How it works</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-3">
          {[['Evening', 'Practise for five minutes, awake.'], ['Overnight', 'Simulated cues revisit what you practised.'], ['Morning', 'A short recall check over coffee.']].map(([t, b], i) => (
            <li key={t} className="rounded-[18px] bg-surface p-5"><div className="text-[12px] font-semibold tabular-nums text-champagne">0{i + 1}</div><div className="mt-1 text-[16px] font-semibold">{t}</div><div className="mt-1 text-[14px] text-ink">{b}</div></li>
          ))}
        </ol>
        <div className="mt-8"><ScienceNote /></div>
      </div>
    </div>
  );
}

function SubjectCard({ s, tall = false }: { s: Subject; tall?: boolean }) {
  const { state } = useStore();
  const p = state.learn[s.id];
  const pct = Math.round(((p?.mastered ?? 0) / GOAL) * 100);
  return (
    <Link to={`/learn/${s.id}`} className="press group block">
      <div className={`relative overflow-hidden rounded-[16px] bg-surface ${tall ? 'aspect-[3/4]' : 'aspect-[16/10]'}`}>
        <Img src={s.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
        <div className="absolute inset-x-3.5 bottom-3.5"><TitleTreatment e={learnExperience(s)} size="sm" /></div>
        {p && <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15"><div className="h-full bg-champagne" style={{ width: `${pct}%` }} /></div>}
      </div>
      <div className="mt-2 flex justify-between px-0.5 text-[12px] text-ink"><span>{s.native ? `${s.native} · ${s.level}` : s.unit}</span><span className="tabular-nums">{p ? `${pct}%` : 'New'}</span></div>
    </Link>
  );
}

export function Quiz({ subject, onDone, count, title }: { subject: Subject; onDone: (correct: number, total: number) => void; count?: number; title?: string }) {
  const cards = useMemo(() => subject.cards.slice(0, count ?? subject.cards.length).map((c) => {
    const h = hash(c.prompt);
    const o = [...c.options];
    for (let i = o.length - 1; i > 0; i--) { const j = (h >> i) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; }
    return { ...c, options: o };
  }), [subject, count]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const c = cards[i];
  const choose = (o: string) => {
    if (picked) return;
    setPicked(o);
    const ok = o === c.answer;
    if (ok) setScore((s) => s + 1);
    window.setTimeout(() => {
      if (i + 1 >= cards.length) onDone(score + (ok ? 1 : 0), cards.length);
      else { setI(i + 1); setPicked(null); }
    }, 900);
  };
  return (
    <div>
      <div className="flex items-center justify-between text-[12px] text-ink">
        <span>{title ?? (subject.kind === 'language' ? 'What does this mean?' : 'Choose the answer')}</span>
        <span className="tabular-nums">{i + 1} of {cards.length}</span>
      </div>
      <div className="mt-2 flex gap-1">{cards.map((_, k) => <span key={k} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${k < i + (picked ? 1 : 0) ? 'bg-champagne' : 'bg-white/12 bg-white/[0.12]'}`} />)}</div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
          <div className={`py-10 text-center leading-tight ${subject.kind === 'language' ? 'font-cormorant text-[44px] font-semibold sm:text-[56px]' : 'text-[24px] font-semibold tracking-[-0.02em] sm:text-[30px]'}`}>{c.prompt}</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {c.options.map((o) => {
              const st = !picked ? '' : o === c.answer ? 'bg-champagne text-black' : o === picked ? 'bg-[#ff453a]/20 text-ivory' : 'opacity-35';
              return (
                <button key={o} onClick={() => choose(o)} className={`press flex h-14 items-center justify-between rounded-[16px] bg-surface px-5 text-left text-[15px] font-medium transition ${st}`}>
                  {o}{picked && o === c.answer && <Check size={17} strokeWidth={2.6} />}
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function LearnSubject() {
  const { id } = useParams();
  const s = SUBJECTS.find((x) => x.id === id);
  const { state, recordPractice, planTonight, toast } = useStore();
  const nav = useNavigate();
  const [mode, setMode] = useState<'overview' | 'quiz' | 'result'>('overview');
  const [result, setResult] = useState({ c: 0, t: 0 });
  if (!s) return <div className="px-6 pt-36 text-center"><Link className="btn-secondary" to="/learn">Back to EIGHT Learn</Link></div>;
  const p = state.learn[s.id];
  const exp = learnExperience(s);

  const schedule = () => {
    planTonight({ experienceId: exp.id, intensity: 'gentle', soundscape: 'pad' });
    toast('Overnight reinforcement scheduled · simulated');
    nav(`/tonight/${exp.id}`);
  };

  return (
    <div>
      <section className={`relative overflow-hidden transition-[height] duration-700 ${mode === 'overview' ? 'h-[56svh] min-h-[420px] lg:h-[66vh]' : 'h-[30svh] min-h-[240px] lg:h-[40vh]'}`}>
        <Img src={s.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/40" />
        <button onClick={() => nav('/learn')} aria-label="Back" className="btn-icon absolute left-5 top-[calc(env(safe-area-inset-top)+72px)] h-10 w-10 lg:left-14 lg:top-[92px]"><ArrowLeft size={18} /></button>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-14">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne">{s.level} · {s.unit}</div>
          <div className="mt-2"><TitleTreatment e={exp} size={mode === 'overview' ? 'lg' : 'md'} /></div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        {mode === 'overview' && (
          <>
            <div className="mt-2 flex items-center gap-4">
              <Ring value={(p?.mastered ?? 0) / GOAL} size={56} stroke={4}><span className="text-[13px] tabular-nums">{p?.mastered ?? 0}</span></Ring>
              <div className="flex-1">
                <div className="text-[15px] font-medium">{p ? `${p.mastered} of ${GOAL} in this unit` : 'Your first evening'}</div>
                <div className="text-[13px] text-ink">{p ? `${p.sessions} sessions · ${state.learnStreak} night streak` : 'Five minutes is all it takes.'}</div>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button className="btn-primary sm:flex-1" onClick={() => setMode('quiz')}><Sun size={17} />Practise now · 5 min</button>
              <button className="btn-secondary sm:flex-1" onClick={schedule}><Moon size={16} />Schedule overnight</button>
            </div>
            <h2 className="mt-9 text-[17px] font-semibold">Tonight’s phrases</h2>
            <div className="mt-3 divide-y divide-white/[0.06] overflow-hidden rounded-[18px] bg-surface">
              {s.cards.map((c) => (
                <div key={c.prompt} className="flex items-baseline justify-between gap-4 px-4 py-3.5">
                  <span className={s.kind === 'language' ? 'font-cormorant text-[21px] font-semibold' : 'text-[15px]'}>{c.prompt}</span><span className="text-right text-[14px] text-ink">{c.answer}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-ink">Overnight sessions only reinforce what you practise awake.</p>
            <div className="mt-8"><ScienceNote /></div>
          </>
        )}
        {mode === 'quiz' && (
          <div className="pt-4">
            <Quiz subject={s} onDone={(c, t) => { setResult({ c, t }); recordPractice(s.id, c, t); setMode('result'); }} />
            <button className="btn-ghost mx-auto mt-6 flex" onClick={() => setMode('overview')}>Exit practice</button>
          </div>
        )}
        {mode === 'result' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center pt-8 text-center">
            <Ring value={result.c / result.t} size={112} stroke={5}><span className="text-[30px] font-semibold tabular-nums tracking-[-0.03em]">{result.c}/{result.t}</span></Ring>
            <h2 className="mt-6 text-[26px] font-semibold tracking-[-0.025em]">{result.c === result.t ? 'Beautifully done.' : 'Lovely practice.'}</h2>
            <p className="mt-2 max-w-sm text-[14px] text-ink">These {result.t} items are ready for a simulated overnight session. We’ll check your recall in the morning.</p>
            <button className="btn-primary mt-7 w-full sm:w-auto sm:px-8" onClick={schedule}><Moon size={16} />Schedule overnight reinforcement</button>
            <button className="btn-ghost mt-2" onClick={() => setMode('overview')}>Back to {s.name}</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
