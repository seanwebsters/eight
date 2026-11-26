import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarCheck, CalendarPlus, Play } from 'lucide-react';
import { LIVE_EVENTS, type LiveEvent } from '../data/catalog';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { Sheet } from '../components/Sheet';
import { clock, eventTime, fmtCountdown, useCountdown } from '../lib/time';

const SPORTS = ['All', 'Football', 'Motorsport', 'Tennis', 'Basketball', 'Music', 'Culture'];

const MODES = [
  { id: 'before', title: 'Asleep before it starts', body: 'Wind down with the pre-event atmosphere, then settle into rest before it begins.' },
  { id: 'summary', title: 'Spoiler-free morning', body: 'Sleep straight through. Wake to a calm recap, revealed only when you choose.' },
  { id: 'cues', title: 'Adaptive cues', body: 'Future research: could moments from the event one day shape gentle cues during sleep? Not an existing capability.', future: true },
];

export default function Live() {
  const { hash } = useLocation();
  const [sel, setSel] = useState<LiveEvent | null>(null);
  const [sport, setSport] = useState('All');
  const list = useMemo(() => LIVE_EVENTS.filter((e) => sport === 'All' || e.sport === sport), [sport]);
  const live = list.filter((e) => e.status === 'live');
  const upcoming = list.filter((e) => e.status === 'upcoming').sort((a, b) => a.offsetMinutes - b.offsetMinutes);
  const hero = LIVE_EVENTS.find((e) => e.status === 'live')!;

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) window.setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
  }, [hash]);

  return (
    <div>
      <section id={hero.id} className="relative h-[62svh] min-h-[460px] overflow-hidden lg:h-[74vh]">
        <Img src={hero.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/40" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-black/70 to-transparent lg:block" />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-14 lg:pb-14">
          <div className="flex items-center gap-2.5 text-[12px] font-semibold">
            <span className="flex items-center gap-1.5 rounded-md bg-[#ff453a] px-2 py-[3px] text-white"><span className="live-dot h-1.5 w-1.5 rounded-full bg-white" />LIVE</span>
            <span className="text-ivory/80">{hero.competition}</span>
          </div>
          <h1 className="mt-3 font-bebas text-[64px] leading-[0.88] tracking-[0.01em] sm:text-[96px]">{hero.title}</h1>
          <Scoreline />
          <div className="mt-5 flex gap-2.5">
            <button className="btn-primary flex-1 sm:flex-none sm:px-8" onClick={() => setSel(hero)}><Play size={16} className="fill-black" />Sleep to this</button>
          </div>
          <p className="mt-3 text-[11px] text-ink">Live indicators and scores are simulated. Live dream experiences are a speculative future capability.</p>
        </div>
      </section>

      <div className="sticky top-[calc(env(safe-area-inset-top)+64px)] z-30 bg-black/90 py-2.5 backdrop-blur-2xl lg:top-[72px]">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 sm:px-8 lg:px-14">
          {SPORTS.map((s) => <button key={s} onClick={() => setSport(s)} className={`chip shrink-0 ${sport === s ? 'chip-active' : ''}`}>{s}</button>)}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5 sm:px-8 lg:mx-0 lg:max-w-none lg:px-14">
        {live.length > 0 && (
          <>
            <h2 className="mt-6 text-[19px] font-semibold tracking-[-0.02em]">Now</h2>
            <div className="mt-3 grid gap-2 lg:grid-cols-2">{live.map((e) => <EventRow key={e.id} e={e} onSchedule={() => setSel(e)} />)}</div>
          </>
        )}
        <h2 className="mt-8 text-[19px] font-semibold tracking-[-0.02em]">Coming up</h2>
        <div className="mt-3 grid gap-2 lg:grid-cols-2">
          {upcoming.map((e) => <EventRow key={e.id} e={e} onSchedule={() => setSel(e)} />)}
          {upcoming.length === 0 && <p className="text-[14px] text-ink">Nothing scheduled in this category.</p>}
        </div>

        <section className="mt-12 grid overflow-hidden rounded-[22px] bg-surface lg:grid-cols-2">
          <Img src={LIVE_EVENTS[2].art} alt="" className="h-48 w-full object-cover lg:h-full" />
          <div className="p-6 sm:p-8">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne">Future research</div>
            <h3 className="mt-2 text-[24px] font-semibold leading-tight tracking-[-0.025em]">Could a stadium’s roar become a gentle cue in your sleep?</h3>
            <p className="mt-2.5 text-[14px] leading-relaxed text-ink">EIGHT Live imagines translating live events into adaptive, sleep-safe cues. That is an open research question. Today the prototype schedules a simulated night and a morning summary.</p>
          </div>
        </section>
      </div>

      <ScheduleSheet ev={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function Scoreline() {
  const [m, setM] = useState(38);
  useEffect(() => { const t = window.setInterval(() => setM((x) => Math.min(90, x + 1)), 6000); return () => window.clearInterval(t); }, []);
  return (
    <div className="mt-3 inline-flex items-center gap-4 rounded-[14px] bg-black/45 px-4 py-2.5 backdrop-blur-xl">
      <span className="text-[14px] font-medium">Home</span>
      <span className="font-display text-[26px] tabular-nums leading-none">1 – 1</span>
      <span className="text-[14px] font-medium">Away</span>
      <span className="ml-1 text-[13px] font-semibold tabular-nums text-[#ff453a]">{m}′</span>
    </div>
  );
}

function EventRow({ e, onSchedule }: { e: LiveEvent; onSchedule: () => void }) {
  const left = useCountdown(e.offsetMinutes);
  const { state } = useStore();
  const scheduled = state.liveScheduled.includes(e.id);
  const live = e.status === 'live';
  const t = eventTime(e.offsetMinutes);
  return (
    <motion.div id={e.id} layout className="flex items-center gap-3.5 rounded-[18px] bg-surface p-2.5 pr-3">
      <div className="relative h-[68px] w-[104px] shrink-0 overflow-hidden rounded-[12px]">
        <Img src={e.art} alt="" loading="lazy" className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12px] text-ink">{e.competition}</div>
        <div className="truncate text-[16px] font-semibold tracking-[-0.01em]">{e.title}</div>
        <div className="mt-0.5 text-[12px] tabular-nums">
          {live ? <span className="font-semibold text-[#ff453a]">LIVE · simulated</span> : <span className="text-ivory/80">{t.toLocaleDateString(undefined, { weekday: 'short' })} {clock(t)} <span className="text-ink">· {fmtCountdown(left)}</span></span>}
        </div>
      </div>
      <button onClick={onSchedule} aria-label={scheduled ? 'Scheduled' : 'Schedule my night'} className={`press grid h-10 w-10 shrink-0 place-items-center rounded-full transition ${scheduled ? 'bg-champagne text-black' : 'bg-white/[0.08] hover:bg-white/[0.14]'}`}>
        {scheduled ? <CalendarCheck size={17} /> : <CalendarPlus size={17} />}
      </button>
    </motion.div>
  );
}

function ScheduleSheet({ ev, onClose }: { ev: LiveEvent | null; onClose: () => void }) {
  const [mode, setMode] = useState('before');
  const { set, planTonight, toast } = useStore();
  const nav = useNavigate();
  const confirm = () => {
    if (!ev) return;
    set((s) => ({ ...s, liveScheduled: Array.from(new Set([...s.liveScheduled, ev.id])) }));
    planTonight({ experienceId: `live-${ev.id}`, intensity: 'balanced', soundscape: 'pad' });
    toast('Night scheduled · simulated');
    onClose();
    nav(`/tonight/live-${ev.id}`);
  };
  return (
    <Sheet open={!!ev} onClose={onClose} title={ev ? 'Schedule my night' : ''}>
      {ev && (
        <>
          <div className="relative -mx-6 mb-5 h-40 overflow-hidden">
            <Img src={ev.art} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0e] to-transparent" />
            <div className="absolute bottom-3 left-6 font-bebas text-[40px] leading-none">{ev.title}</div>
          </div>
          <div className="space-y-2">
            {MODES.map((m) => (
              <button key={m.id} onClick={() => setMode(m.id)} className={`w-full rounded-[16px] p-4 text-left transition ${mode === m.id ? 'bg-white/[0.1] ring-1 ring-champagne/60' : 'bg-white/[0.04] hover:bg-white/[0.07]'}`}>
                <div className="flex items-center justify-between text-[15px] font-medium">
                  <span>{m.title}{m.future && <span className="ml-2 rounded-[5px] bg-white/[0.08] px-1.5 py-[2px] text-[9px] font-semibold uppercase tracking-[0.12em] text-ink">Concept</span>}</span>
                  <span className={`grid h-5 w-5 place-items-center rounded-full border ${mode === m.id ? 'border-champagne bg-champagne' : 'border-white/25'}`}>{mode === m.id && <span className="h-2 w-2 rounded-full bg-black" />}</span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-ink">{m.body}</p>
              </button>
            ))}
          </div>
          <button className="btn-primary mt-6 w-full" onClick={confirm}>Schedule & prepare tonight</button>
        </>
      )}
    </Sheet>
  );
}
