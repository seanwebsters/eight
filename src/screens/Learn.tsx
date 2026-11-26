import { useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Check, Flame, Moon, Sun, X, FlaskConical } from 'lucide-react';
import { SUBJECTS, type Subject } from '../data/catalog';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { Pill } from '../components/Cards';
import { hash } from '../lib/sleep';

export function Ring({ value, size = 56, stroke = 4, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={stroke} fill="none" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} stroke="url(#ringg)" strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(1, value)) }} transition={{ duration: 1.2, ease: 'easeOut' }} />
        <defs><linearGradient id="ringg"><stop offset="0" stopColor="#b9a8ff" /><stop offset="1" stopColor="#fff" /></linearGradient></defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-xs font-medium">{children}</div>
    </div>
  );
}

const GOAL = 60;

export function ScienceNote() {
  return (
    <div className="rounded-3xl bg-white/[0.03] p-5 hairline sm:p-6">
      <div className="flex items-center gap-2 eyebrow text-lumen"><FlaskConical size={14} />What the science suggests</div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <div className="flex items-center gap-2 text-[14px] font-medium"><Check size={15} className="text-emerald-300" />Reinforcing what you’ve learned</div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/55">Sleep is thought to help consolidate memories formed while awake. Research into cueing during sleep (targeted memory reactivation) suggests it may strengthen recently practised material. EIGHT Learn is built around this idea.</p>
        </div>
        <div>
          <div className="flex items-center gap-2 text-[14px] font-medium"><X size={15} className="text-[#ff8da1]" />Learning brand-new subjects asleep</div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/55">Acquiring entirely new knowledge while asleep remains unproven. EIGHT never claims to teach you something you haven’t first studied awake. Overnight sessions in this prototype are simulated.</p>
        </div>
      </div>
    </div>
  );
}

export default function Learn() {
  const { state } = useStore();
  const total = Object.values(state.learn).reduce((a, p) => a + p.mastered, 0);
  return (
    <div className="px-5 pt-[84px] sm:px-8 lg:px-8 lg:pt-2">
      <h1 className="font-display text-[44px] leading-none sm:text-6xl">EIGHT Learn</h1>
      <p className="mt-2 max-w-xl text-[14px] text-white/55">Practise for five minutes before bed. Reinforce overnight. Recall in the morning.</p>

      <div className="mt-6 grid grid-cols-3 gap-2.5 lg:max-w-2xl">
        <div className="card p-4"><Flame size={18} className="text-dawn" /><div className="mt-3 text-2xl font-medium tabular-nums">{state.learnStreak}</div><div className="text-xs text-white/45">night streak</div></div>
        <div className="card p-4"><BookOpen size={18} className="text-lumen" /><div className="mt-3 text-2xl font-medium tabular-nums">{total}</div><div className="text-xs text-white/45">items learned</div></div>
        <div className="card p-4"><Moon size={18} className="text-mist-200" /><div className="mt-3 text-2xl font-medium tabular-nums">{Object.values(state.learn).reduce((a, p) => a + p.sessions, 0)}</div><div className="text-xs text-white/45">sessions</div></div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 text-center text-[12px] text-white/60 lg:max-w-2xl">
        {[['1', 'Practise awake', '5 minutes'], ['2', 'Reinforce overnight', 'simulated cues'], ['3', 'Recall at sunrise', 'morning quiz']].map(([n, t, s]) => (
          <div key={n} className="rounded-2xl bg-white/[0.03] px-2 py-4 hairline">
            <div className="mx-auto grid h-7 w-7 place-items-center rounded-full bg-white/10 text-[12px] font-medium text-white">{n}</div>
            <div className="mt-2 text-[13px] font-medium text-white">{t}</div>
            <div className="text-[11px] text-white/40">{s}</div>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-[19px] font-medium">Languages</h2>
      <SubjectGrid list={SUBJECTS.filter((s) => s.kind === 'language')} />
      <h2 className="mt-10 text-[19px] font-medium">Knowledge</h2>
      <SubjectGrid list={SUBJECTS.filter((s) => s.kind === 'knowledge')} />

      <div className="mt-10"><ScienceNote /></div>
    </div>
  );
}

function SubjectGrid({ list }: { list: Subject[] }) {
  const { state } = useStore();
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {list.map((s) => {
        const p = state.learn[s.id];
        return (
          <Link key={s.id} to={`/learn/${s.id}`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl hairline">
            <Img src={s.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/30 to-transparent" />
            <div className="absolute right-3 top-3"><Ring value={(p?.mastered ?? 0) / GOAL} size={40} stroke={3}>{Math.round(((p?.mastered ?? 0) / GOAL) * 100)}</Ring></div>
            <div className="absolute bottom-4 left-4 right-4">
              <div className="font-display text-[28px] leading-none">{s.name}</div>
              <div className="mt-1 text-xs text-white/55">{s.native ? `${s.native} · ${s.level}` : s.unit}</div>
            </div>
          </Link>
        );
      })}
    </div>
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
      <div className="flex items-center justify-between text-xs text-white/45">
        <span>{title ?? (subject.kind === 'language' ? 'What does this mean?' : 'Choose the answer')}</span>
        <span className="tabular-nums">{i + 1} / {cards.length}</span>
      </div>
      <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/10"><motion.div className="h-full bg-white" animate={{ width: `${((i + (picked ? 1 : 0)) / cards.length) * 100}%` }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
          <div className="py-10 text-center font-display text-[40px] leading-tight sm:text-5xl">{c.prompt}</div>
          <div className="grid gap-2 sm:grid-cols-2">
            {c.options.map((o) => {
              const state = !picked ? '' : o === c.answer ? 'bg-emerald-400/20 ring-1 ring-emerald-300/70' : o === picked ? 'bg-[#ff4d6d]/15 ring-1 ring-[#ff8da1]/60' : 'opacity-40';
              return (
                <button key={o} onClick={() => choose(o)} className={`flex h-14 items-center justify-between rounded-2xl bg-white/[0.06] px-5 text-left text-[15px] hairline transition hover:bg-white/10 ${state}`}>
                  {o}{picked && o === c.answer && <Check size={17} className="text-emerald-300" />}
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
  if (!s) return <div className="px-6 pt-32 text-center"><Link className="btn-secondary" to="/learn">Back to EIGHT Learn</Link></div>;
  const p = state.learn[s.id];

  const schedule = () => {
    planTonight({ experienceId: `learn-${s.id}`, intensity: 'gentle', soundscape: 'pad' });
    toast('Overnight reinforcement scheduled · simulated');
    nav(`/tonight/learn-${s.id}`);
  };

  return (
    <div>
      <section className="relative h-[44svh] min-h-[320px] overflow-hidden lg:mx-8 lg:rounded-[28px] lg:hairline">
        <Img src={s.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-night-950/30" />
        <button onClick={() => nav('/learn')} aria-label="Back" className="absolute left-5 top-[84px] lg:top-6 grid h-10 w-10 place-items-center rounded-full glass hairline sm:left-8 lg:left-8"><ArrowLeft size={18} /></button>
        <div className="absolute bottom-6 left-5 right-5 sm:left-8 lg:left-8">
          <Pill>{s.level} · {s.unit}</Pill>
          <h1 className="mt-3 font-display text-[52px] leading-none sm:text-7xl">{s.name}</h1>
          {s.native && <div className="mt-1 font-display text-2xl italic text-white/60">{s.native}</div>}
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        {mode === 'overview' && (
          <>
            <div className="flex items-center gap-5 rounded-3xl bg-white/[0.04] p-5 hairline">
              <Ring value={(p?.mastered ?? 0) / GOAL} size={72} stroke={5}><span className="text-base">{p?.mastered ?? 0}</span></Ring>
              <div className="flex-1">
                <div className="text-[15px] font-medium">{p ? `${p.mastered} of ${GOAL} items in this unit` : 'Start your first unit'}</div>
                <div className="mt-0.5 text-[13px] text-white/50">{p ? `${p.sessions} sessions · last practised ${p.lastPractised}` : 'Five minutes is all it takes tonight.'}</div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-dawn"><Flame size={13} />{state.learnStreak} night streak</div>
              </div>
            </div>

            <h2 className="mt-8 text-[17px] font-medium">Tonight’s set</h2>
            <div className="mt-3 divide-y divide-white/[0.06] rounded-2xl bg-white/[0.03] hairline">
              {s.cards.map((c) => (
                <div key={c.prompt} className="flex items-center justify-between px-4 py-3.5 text-[15px]">
                  <span>{c.prompt}</span><span className="text-white/45">{c.answer}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button className="btn-primary flex-1" onClick={() => setMode('quiz')}><Sun size={17} />Practise now · {s.cards.length} items</button>
              <button className="btn-secondary flex-1" onClick={schedule}><Moon size={16} />Schedule overnight</button>
            </div>
            <p className="mt-3 text-center text-xs text-white/40">Overnight sessions reinforce only what you practise awake.</p>
            <div className="mt-10"><ScienceNote /></div>
          </>
        )}
        {mode === 'quiz' && (
          <div className="pt-4">
            <Quiz subject={s} onDone={(c, t) => { setResult({ c, t }); recordPractice(s.id, c, t); setMode('result'); }} />
            <button className="btn-ghost mx-auto mt-6 flex" onClick={() => setMode('overview')}>Exit practice</button>
          </div>
        )}
        {mode === 'result' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="pt-8 text-center">
            <Ring value={result.c / result.t} size={120} stroke={6}><span className="font-display text-4xl">{result.c}/{result.t}</span></Ring>
            <h2 className="mt-6 font-display text-4xl">{result.c === result.t ? 'Beautifully done.' : 'Lovely practice.'}</h2>
            <p className="mx-auto mt-2 max-w-sm text-[14px] text-white/55">These {result.t} items are ready for a simulated overnight reinforcement session. We’ll check your recall in the morning.</p>
            <button className="btn-primary mt-7 w-full sm:w-auto" onClick={schedule}><Moon size={16} className="fill-night-950" />Schedule overnight reinforcement</button>
            <button className="btn-ghost mx-auto mt-3 flex" onClick={() => setMode('overview')}>Back to {s.name}</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
