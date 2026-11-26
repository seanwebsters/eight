import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Flame, Lock, Plus, Trash2 } from 'lucide-react';
import { useStore, type Night } from '../state/store';
import { Img } from '../components/Img';
import { Hypnogram } from '../components/Hypnogram';
import { ExperienceCard, SimTag } from '../components/Cards';
import { Sheet } from '../components/Sheet';
import { fmtDuration } from '../lib/sleep';
import { SUBJECTS } from '../data/catalog';
import { Ring } from './Learn';

const TABS = ['Nights', 'Dreams', 'Library', 'Learning'] as const;
type Tab = (typeof TABS)[number];

const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, opts);

export default function Nights() {
  const { state, populateSample } = useStore();
  const [tab, setTab] = useState<Tab>('Nights');
  const [open, setOpen] = useState<Night | null>(null);
  const avg = state.nights.length ? state.nights.reduce((a, n) => a + n.minutes, 0) / state.nights.length : 0;

  return (
    <div className="px-5 pt-[84px] sm:px-8 lg:px-8 lg:pt-2">
      <h1 className="font-display text-[44px] leading-none sm:text-6xl">My Nights</h1>
      <p className="mt-2 flex items-center gap-1.5 text-[14px] text-white/50"><Lock size={13} />Private to you · stored on this device</p>

      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:max-w-4xl">
        {[
          [state.nights.length, 'nights'],
          [avg ? fmtDuration(avg) : '—', 'average sleep'],
          [state.journal.filter((j) => j.saved).length, 'dreams saved'],
          [state.created.length, 'creations'],
        ].map(([v, l]) => (
          <div key={l as string} className="card p-4"><div className="font-display text-3xl leading-none">{v}</div><div className="mt-1.5 text-xs text-white/45">{l}</div></div>
        ))}
      </div>

      <div className="sticky top-[60px] z-30 lg:top-[100px] -mx-5 mt-6 bg-night-950/80 px-5 py-3 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-8 lg:px-8">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`chip ${tab === t ? 'chip-active' : ''}`}>{t}</button>)}
        </div>
      </div>

      {state.nights.length === 0 && tab === 'Nights' ? (
        <div className="py-20 text-center">
          <div className="font-display text-3xl">Your first night will appear here</div>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/50">Choose an experience tonight, and your sleep timeline, dreams and creations will gather in this space.</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/" className="btn-primary">Choose tonight</Link>
            <button className="btn-secondary" onClick={populateSample}>Load sample nights</button>
          </div>
        </div>
      ) : (
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mt-4">
          {tab === 'Nights' && <NightsTab onOpen={setOpen} />}
          {tab === 'Dreams' && <DreamsTab />}
          {tab === 'Library' && <LibraryTab />}
          {tab === 'Learning' && <LearningTab />}
        </motion.div>
      )}

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? fmtDate(open.date, { weekday: 'long', day: 'numeric', month: 'long' }) : ''} wide>
        {open && <NightDetail n={open} />}
      </Sheet>
    </div>
  );
}

function NightDetail({ n }: { n: Night }) {
  const { state } = useStore();
  const dreams = state.journal.filter((j) => j.date === n.date);
  return (
    <div>
      <div className="relative -mx-6 h-44 overflow-hidden">
        <Img src={n.art} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c1c] to-transparent" />
        <div className="absolute bottom-3 left-6 font-display text-3xl">{n.title}</div>
      </div>
      <div className="mt-4 flex items-center justify-between text-[14px]"><span>{fmtDuration(n.minutes)} in bed</span><SimTag /></div>
      <div className="mt-4"><Hypnogram stages={n.stages} /></div>
      {dreams.map((d) => (
        <div key={d.id} className="mt-5 flex gap-3 rounded-2xl bg-white/[0.04] p-3 hairline">
          {d.image && <Img src={d.image} alt="" className="h-16 w-24 rounded-xl object-cover" />}
          <div><div className="text-[14px] font-medium">{d.title}</div><p className="line-clamp-2 text-xs text-white/55">{d.text}</p></div>
        </div>
      ))}
      <Link to={`/experience/${n.experienceId}`} className="btn-secondary mt-6 w-full">Revisit this experience</Link>
    </div>
  );
}

function NightsTab({ onOpen }: { onOpen: (n: Night) => void }) {
  const { state } = useStore();
  const [offset, setOffset] = useState(0);
  const month = useMemo(() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + offset); return d; }, [offset]);
  const byDate = useMemo(() => Object.fromEntries(state.nights.map((n) => [n.date, n])), [state.nights]);
  const first = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const last14 = [...state.nights].slice(0, 14).reverse();
  const max = Math.max(...last14.map((n) => n.minutes), 480);

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr] lg:gap-10">
      <div className="space-y-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <button aria-label="Previous month" onClick={() => setOffset((o) => o - 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><ChevronLeft size={16} /></button>
            <div className="text-[15px] font-medium">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
            <button aria-label="Next month" onClick={() => setOffset((o) => Math.min(0, o + 1))} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30" disabled={offset === 0}><ChevronRight size={16} /></button>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] text-white/35">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <div key={i}>{d}</div>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: first }).map((_, i) => <div key={`b${i}`} />)}
            {Array.from({ length: days }).map((_, i) => {
              const iso = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
              const n = byDate[iso];
              return (
                <button key={iso} disabled={!n} onClick={() => n && onOpen(n)} className={`relative aspect-square overflow-hidden rounded-lg text-[11px] ${n ? 'ring-1 ring-white/20' : 'text-white/30'}`}>
                  {n && <Img src={n.art} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />}
                  <span className={`relative ${n ? 'font-semibold text-white drop-shadow' : ''}`}>{i + 1}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between"><div className="text-[15px] font-medium">Sleep history</div><SimTag /></div>
          <div className="mt-4 flex h-28 items-end gap-1.5">
            {last14.map((n) => (
              <button key={n.id} onClick={() => onOpen(n)} className="group flex flex-1 flex-col items-center gap-1" aria-label={`${fmtDate(n.date)}: ${fmtDuration(n.minutes)}`}>
                <motion.div initial={{ height: 0 }} animate={{ height: `${(n.minutes / max) * 96}px` }} transition={{ duration: 0.8 }} className="w-full rounded-md bg-gradient-to-t from-lumen/40 to-white/80 group-hover:to-white" />
              </button>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-white/35"><span>{last14[0] && fmtDate(last14[0].date, { day: 'numeric', month: 'short' })}</span><span>Last night</span></div>
        </div>
      </div>

      <div>
        <div className="eyebrow mb-3">Timeline</div>
        <div className="relative space-y-3 before:absolute before:bottom-4 before:left-[7px] before:top-4 before:w-px before:bg-white/10">
          {state.nights.map((n, i) => (
            <motion.button key={n.id} onClick={() => onOpen(n)} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }} className="relative flex w-full items-stretch gap-4 pl-6 text-left">
              <span className="absolute left-0 top-1/2 h-[15px] w-[15px] -translate-y-1/2 rounded-full border-2 border-night-950 bg-lumen/80" />
              <div className="group relative flex-1 overflow-hidden rounded-2xl hairline">
                <Img src={n.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-75" />
                <div className="absolute inset-0 bg-gradient-to-r from-night-950/95 via-night-950/70 to-night-950/20" />
                <div className="relative flex items-center gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-white/50">{fmtDate(n.date)}</div>
                    <div className="truncate font-display text-[24px] leading-tight">{n.title}</div>
                    <div className="text-xs text-white/55">{fmtDuration(n.minutes)} · simulated</div>
                  </div>
                  <div className="hidden w-48 sm:block"><Hypnogram stages={n.stages} compact /></div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

function DreamsTab() {
  const { state, addJournal, set, toast } = useStore();
  const [draft, setDraft] = useState('');
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="grid gap-4 sm:grid-cols-2">
        {state.journal.length === 0 && <p className="text-sm text-white/50 sm:col-span-2">No dreams recorded yet. Your mornings will fill this journal.</p>}
        {state.journal.map((j) => (
          <article key={j.id} className="group overflow-hidden rounded-3xl bg-white/[0.04] hairline">
            {j.image && (
              <div className="relative aspect-[16/10]">
                <Img src={j.image} alt="Artistic interpretation" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/75 backdrop-blur">Morning Replay · interpretation</span>
              </div>
            )}
            <div className="p-5">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-white/45">
                <span>{fmtDate(j.date)}</span>
                <button aria-label="Delete entry" onClick={() => { set((s) => ({ ...s, journal: s.journal.filter((x) => x.id !== j.id) })); toast('Entry deleted'); }} className="opacity-0 transition group-hover:opacity-100 max-lg:opacity-60"><Trash2 size={14} /></button>
              </div>
              <h3 className="mt-1 font-display text-2xl">{j.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-white/65">{j.text}</p>
              {(j.mood || j.vividness) && <div className="mt-3 flex gap-2 text-xs text-white/45">{j.mood && <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5">{j.mood}</span>}{j.vividness && <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5">Vividness {j.vividness}/5</span>}</div>}
            </div>
          </article>
        ))}
      </div>
      <div className="card h-fit p-5 lg:sticky lg:top-[130px]">
        <div className="text-[15px] font-medium">Quick journal entry</div>
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={4} placeholder="Anything you remember…" aria-label="Journal entry"
          className="mt-3 w-full resize-none rounded-2xl bg-white/[0.05] p-3 text-[14px] outline-none hairline placeholder:text-white/30 focus:ring-1 focus:ring-lumen/50" />
        <button className="btn-primary mt-3 w-full" disabled={!draft.trim()} onClick={() => { addJournal({ title: 'Journal entry', text: draft.trim(), saved: false }); setDraft(''); toast('Journal entry saved'); }}><Plus size={16} />Add to journal</button>
        <Link to="/morning" className="btn-ghost mt-2 w-full">Open this morning’s recall</Link>
      </div>
    </div>
  );
}

function LibraryTab() {
  const { state, getExperience } = useStore();
  const saved = state.saved.map(getExperience).filter(Boolean);
  const worlds = saved.filter((e) => e!.illustrative || e!.kind === 'original');
  return (
    <div className="space-y-10">
      <Section title="Saved experiences" empty="Tap the + on any experience to save it here.">
        {saved.map((e) => <ExperienceCard key={e!.id} e={e!} />)}
      </Section>
      <Section title="Your creations" empty="Dreams you make in EIGHT Create will live here." action={<Link to="/create" className="btn-ghost h-8 text-[13px]"><Plus size={14} />New</Link>}>
        {state.created.map((e) => <ExperienceCard key={e.id} e={e} />)}
      </Section>
      <Section title="Favourite fictional worlds" empty="Save Originals and blockbuster worlds to collect them here.">
        {worlds.map((e) => <ExperienceCard key={e!.id} e={e!} variant="poster" />)}
      </Section>
    </div>
  );
}

function Section({ title, children, empty, action }: { title: string; children: React.ReactNode[]; empty: string; action?: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between"><h2 className="text-[17px] font-medium">{title}</h2>{action}</div>
      {children.length ? <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:-mx-8 lg:px-8">{children}</div> : <p className="text-sm text-white/45">{empty}</p>}
    </section>
  );
}

function LearningTab() {
  const { state } = useStore();
  return (
    <div>
      <div className="card mb-4 flex items-center gap-4 p-5 lg:max-w-xl">
        <Flame className="text-dawn" />
        <div><div className="text-[15px] font-medium">{state.learnStreak} night learning streak</div><div className="text-xs text-white/45">Practise awake, reinforce overnight (simulated)</div></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SUBJECTS.map((s) => {
          const p = state.learn[s.id];
          return (
            <Link key={s.id} to={`/learn/${s.id}`} className="flex items-center gap-4 rounded-2xl bg-white/[0.04] p-4 hairline transition hover:bg-white/[0.07]">
              <Ring value={(p?.mastered ?? 0) / 60} size={52}>{p?.mastered ?? 0}</Ring>
              <div><div className="text-[15px] font-medium">{s.name}</div><div className="text-xs text-white/45">{p ? `${p.sessions} sessions` : 'Not started'}</div></div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
