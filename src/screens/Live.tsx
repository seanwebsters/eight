import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarCheck, CalendarPlus, FlaskConical, Moon } from 'lucide-react';
import { LIVE_EVENTS, type LiveEvent } from '../data/catalog';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { LiveBadge, Pill } from '../components/Cards';
import { Sheet } from '../components/Sheet';
import { clock, eventTime, fmtCountdown, useCountdown } from '../lib/time';

const MODES = [
  { id: 'before', title: 'Asleep before it starts', body: 'Wind down with the pre-match atmosphere, then drift into rest mode before kick-off.' },
  { id: 'summary', title: 'Spoiler-free morning summary', body: 'Sleep straight through. Wake to a calm recap when you choose to reveal it.' },
  { id: 'cues', title: 'Adaptive cues (future research)', body: 'A concept only: exploring whether moments from the event could one day shape gentle sensory cues during sleep. Not an existing capability.' },
];

export default function Live() {
  const { hash } = useLocation();
  const [sel, setSel] = useState<LiveEvent | null>(null);
  const live = LIVE_EVENTS.filter((e) => e.status === 'live');
  const upcoming = LIVE_EVENTS.filter((e) => e.status === 'upcoming');
  const hero = live[0];

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) window.setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
  }, [hash]);

  return (
    <div className="pt-[76px] lg:pt-2">
      <div className="px-5 sm:px-8 lg:px-8">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-[34px] leading-none sm:text-5xl">EIGHT Live</h1>
        </div>
        <p className="mt-2 max-w-xl text-[14px] text-white/55">Plan your sleep around the moments that matter. Schedules and live indicators are simulated for this prototype.</p>
      </div>

      <section id={hero.id} className="relative mx-5 mt-6 overflow-hidden rounded-3xl hairline sm:mx-8 lg:mx-8">
        <div className="relative aspect-[4/5] sm:aspect-[21/9]">
          <Img src={hero.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
          <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
            <div className="flex gap-2"><LiveBadge label="Live now · simulated" /><Pill>{hero.competition}</Pill></div>
            <h2 className="mt-3 font-display text-[32px] leading-none sm:text-5xl">{hero.title}</h2>
            <p className="mt-2 max-w-lg text-[14px] text-white/70">{hero.description}</p>
            <div className="mt-5 flex gap-2.5">
              <button className="btn-primary" onClick={() => setSel(hero)}><Moon size={16} className="fill-night-950" />Sleep to this</button>
              <LiveTicker />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10 px-5 sm:px-8 lg:px-8">
        <h2 className="text-[19px] font-medium">On now</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {live.slice(1).map((e) => <EventRow key={e.id} e={e} onSchedule={() => setSel(e)} />)}
        </div>
        <h2 className="mt-10 text-[19px] font-medium">Coming up</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((e) => <EventRow key={e.id} e={e} onSchedule={() => setSel(e)} />)}
        </div>
      </section>

      <section className="mx-5 mt-12 rounded-3xl bg-gradient-to-br from-[#1b1840] to-night-900 p-6 hairline sm:mx-8 sm:p-8 lg:mx-8">
        <div className="flex items-center gap-2 eyebrow text-lumen"><FlaskConical size={14} />Future vision · research direction</div>
        <h3 className="mt-3 max-w-2xl font-display text-3xl leading-tight sm:text-4xl">Could the roar of a stadium become a gentle cue in your sleep?</h3>
        <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-white/60">
          EIGHT Live imagines a future in which live event information might be translated into adaptive, sleep-safe sensory cues. This is an open research question, not an existing capability. Today’s prototype schedules a simulated night and a morning summary only.
        </p>
      </section>

      <ScheduleSheet ev={sel} onClose={() => setSel(null)} />
    </div>
  );
}

function LiveTicker() {
  const [m, setM] = useState(38);
  useEffect(() => { const t = window.setInterval(() => setM((x) => x + 1), 6000); return () => window.clearInterval(t); }, []);
  return <div className="btn-secondary pointer-events-none tabular-nums">{m}′ · 1 – 1</div>;
}

function EventRow({ e, onSchedule }: { e: LiveEvent; onSchedule: () => void }) {
  const left = useCountdown(e.offsetMinutes);
  const { state } = useStore();
  const scheduled = state.liveScheduled.includes(e.id);
  return (
    <div id={e.id} className="flex items-center gap-4 rounded-2xl bg-white/[0.04] p-3 hairline">
      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl">
        <Img src={e.art} alt="" loading="lazy" className="h-full w-full object-cover" />
        {e.status === 'live' && <span className="live-dot absolute left-2 top-2 h-2 w-2 rounded-full bg-[#ff4d6d]" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-white/45">{e.competition}</div>
        <div className="truncate text-[15px] font-medium">{e.title}</div>
        <div className="mt-0.5 text-xs tabular-nums text-white/50">
          {e.status === 'live' ? 'Live now · simulated' : `${clock(eventTime(e.offsetMinutes))} · ${fmtCountdown(left)}`}
        </div>
      </div>
      <button onClick={onSchedule} aria-label={scheduled ? 'Scheduled' : 'Schedule my night'} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition ${scheduled ? 'bg-white text-night-950' : 'bg-white/10 hover:bg-white/15'}`}>
        {scheduled ? <CalendarCheck size={17} /> : <CalendarPlus size={17} />}
      </button>
    </div>
  );
}

function ScheduleSheet({ ev, onClose }: { ev: LiveEvent | null; onClose: () => void }) {
  const [mode, setMode] = useState('before');
  const { set, planTonight, toast } = useStore();
  const nav = useNavigate();
  if (!ev) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const confirm = () => {
    set((s) => ({ ...s, liveScheduled: Array.from(new Set([...s.liveScheduled, ev.id])) }));
    planTonight({ experienceId: `live-${ev.id}`, intensity: 'balanced', soundscape: 'pad' });
    toast('Night scheduled · simulated');
    onClose();
    nav(`/tonight/live-${ev.id}`);
  };
  return (
    <Sheet open={!!ev} onClose={onClose} title="Schedule my night">
      <div className="relative -mx-6 mb-5 h-36 overflow-hidden">
        <Img src={ev.art} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c1c] to-transparent" />
        <div className="absolute bottom-3 left-6 font-display text-3xl">{ev.title}</div>
      </div>
      <div className="space-y-2">
        {MODES.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} className={`w-full rounded-2xl p-4 text-left transition ${mode === m.id ? 'bg-white/[0.1] ring-1 ring-white/40' : 'bg-white/[0.04] hairline hover:bg-white/[0.07]'}`}>
            <div className="flex items-center justify-between text-[15px] font-medium">{m.title}<span className={`h-4 w-4 rounded-full border ${mode === m.id ? 'border-[5px] border-white' : 'border-white/30'}`} /></div>
            <p className="mt-1 text-[13px] leading-relaxed text-white/55">{m.body}</p>
          </button>
        ))}
      </div>
      <button className="btn-primary mt-6 w-full" onClick={confirm}>Schedule & prepare tonight</button>
    </Sheet>
  );
}
