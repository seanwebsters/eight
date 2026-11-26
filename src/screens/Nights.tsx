import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Lock, Plus, Star, Trash2 } from 'lucide-react';
import { useStore, type Night } from '../state/store';
import { Img } from '../components/Img';
import { Hypnogram } from '../components/Hypnogram';
import { ExperienceCard, SimTag } from '../components/Cards';
import { Sheet } from '../components/Sheet';
import { Avatar } from '../components/Shell';
import { fmtDuration } from '../lib/sleep';
import { EXPERIENCES, SUBJECTS } from '../data/catalog';
import { Ring } from './Learn';

const TABS = ['Diary', 'Dreams', 'Library', 'Learning', 'Sleep'] as const;
type Tab = (typeof TABS)[number];

const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, opts);

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-[1px]" aria-label={`Vividness ${n} of 5`}>
      {[1, 2, 3, 4, 5].map((k) => <Star key={k} size={11} className={k <= n ? 'fill-champagne text-champagne' : 'text-white/15'} />)}
    </span>
  );
}

export default function Nights() {
  const { state, populateSample, getExperience } = useStore();
  const [tab, setTab] = useState<Tab>('Diary');
  const [open, setOpen] = useState<Night | null>(null);
  const worldsVisited = new Set(state.nights.map((n) => n.experienceId)).size;
  const favourites = state.saved.map(getExperience).filter((e) => e && e.kind !== 'learn').slice(0, 4);
  const empty = state.nights.length === 0 && state.journal.length === 0;

  return (
    <div className="pt-[calc(env(safe-area-inset-top)+76px)] lg:pt-[104px]">
      {/* Profile header */}
      <header className="relative px-5 sm:px-8 lg:px-14">
        {favourites[0] && (
          <div className="pointer-events-none absolute inset-x-0 -top-40 h-[340px] overflow-hidden opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)] lg:-top-[104px]">
            <Img src={favourites[0]!.art} alt="" className="h-full w-full object-cover blur-[2px]" />
          </div>
        )}
        <div className="relative flex items-center gap-4">
          <Avatar size={68} />
          <div className="min-w-0">
            <h1 className="text-[26px] font-semibold tracking-[-0.03em]">{state.name}</h1>
            <p className="flex items-center gap-1.5 text-[13px] text-ink"><Lock size={12} />Private · stored only on this device</p>
          </div>
        </div>
        <div className="relative mt-5 flex divide-x divide-white/[0.08]">
          {[[state.nights.length, 'Nights'], [worldsVisited, 'Worlds'], [state.journal.filter((j) => j.saved).length, 'Dreams'], [state.created.length, 'Created'], [state.learnStreak, 'Streak']].map(([v, l]) => (
            <div key={l as string} className="flex-1 px-1 text-center first:pl-0 sm:flex-none sm:px-6 sm:first:pl-0 sm:text-left">
              <div className="text-[20px] font-semibold tabular-nums tracking-[-0.02em]">{v}</div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-ink">{l}</div>
            </div>
          ))}
        </div>
      </header>

      {favourites.length > 0 && (
        <section className="mt-8 px-5 sm:px-8 lg:px-14">
          <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">Favourite worlds</div>
          <div className="grid max-w-2xl grid-cols-4 gap-2 sm:gap-3">
            {favourites.map((e) => (
              <Link key={e!.id} to={`/experience/${e!.id}`} className="press relative aspect-[2/3] overflow-hidden rounded-[10px] bg-surface">
                <Img src={e!.art} alt={e!.title} className="h-full w-full object-cover" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="sticky top-[calc(env(safe-area-inset-top)+64px)] z-30 mt-8 bg-black/90 py-2.5 backdrop-blur-2xl lg:top-[72px]">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 sm:px-8 lg:px-14">
          {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`chip shrink-0 ${tab === t ? 'chip-active' : ''}`}>{t}</button>)}
        </div>
      </div>

      {empty && tab !== 'Library' && tab !== 'Learning' ? (
        <div className="px-6 py-20 text-center">
          <div className="text-[22px] font-semibold tracking-[-0.02em]">Your first night will appear here</div>
          <p className="mx-auto mt-2 max-w-sm text-[14px] text-ink">Choose an experience tonight. Your diary, dreams and sleep will gather in this space.</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/" className="btn-primary">Choose tonight</Link>
            <button className="btn-secondary" onClick={populateSample}>Load sample nights</button>
          </div>
        </div>
      ) : (
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mt-3 px-5 sm:px-8 lg:px-14">
          {tab === 'Diary' && <Diary onOpen={setOpen} />}
          {tab === 'Dreams' && <Dreams />}
          {tab === 'Library' && <Library />}
          {tab === 'Learning' && <Learning />}
          {tab === 'Sleep' && <Sleep onOpen={setOpen} />}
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
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0e] to-transparent" />
        <div className="absolute bottom-3 left-6 text-[24px] font-semibold tracking-[-0.02em]">{n.title}</div>
      </div>
      <div className="mt-4 flex items-center justify-between text-[14px]"><span>{fmtDuration(n.minutes)} in bed</span><SimTag /></div>
      <div className="mt-4"><Hypnogram stages={n.stages} /></div>
      {dreams.map((d) => (
        <div key={d.id} className="mt-5 flex gap-3 rounded-[14px] bg-white/[0.04] p-3">
          {d.image && <Img src={d.image} alt="" className="h-20 w-14 rounded-[8px] object-cover" />}
          <div><div className="text-[14px] font-medium">{d.title}</div><p className="mt-0.5 line-clamp-3 text-[13px] text-ink">{d.text}</p></div>
        </div>
      ))}
      <Link to={`/experience/${n.experienceId}`} className="btn-secondary mt-6 w-full">Revisit this experience</Link>
    </div>
  );
}

function Diary({ onOpen }: { onOpen: (n: Night) => void }) {
  const { state } = useStore();
  const months = useMemo(() => {
    const m = new Map<string, Night[]>();
    state.nights.forEach((n) => {
      const k = fmtDate(n.date, { month: 'long', year: 'numeric' });
      m.set(k, [...(m.get(k) ?? []), n]);
    });
    return [...m.entries()];
  }, [state.nights]);
  return (
    <div className="lg:max-w-3xl">
      {months.map(([month, nights]) => (
        <section key={month} className="mt-4">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink">{month}</div>
          <div className="divide-y divide-white/[0.06]">
            {nights.map((n) => {
              const dream = state.journal.find((j) => j.date === n.date);
              return (
                <button key={n.id} onClick={() => onOpen(n)} className="flex w-full items-center gap-4 py-3 text-left transition hover:bg-white/[0.02]">
                  <div className="w-9 shrink-0 text-center">
                    <div className="text-[22px] font-semibold leading-none tabular-nums tracking-[-0.03em]">{new Date(n.date + 'T12:00').getDate()}</div>
                    <div className="text-[10px] uppercase text-ink">{fmtDate(n.date, { weekday: 'short' })}</div>
                  </div>
                  <Img src={n.art} alt="" loading="lazy" className="h-[66px] w-[44px] shrink-0 rounded-[6px] object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-medium">{n.title}</div>
                    <div className="mt-1 flex items-center gap-2 text-[12px] text-ink">
                      {dream?.vividness ? <Stars n={dream.vividness} /> : <span>{fmtDuration(n.minutes)}</span>}
                      {dream?.saved && <Heart size={11} className="fill-champagne text-champagne" />}
                      {dream && <span className="truncate">“{dream.title}”</span>}
                    </div>
                  </div>
                  <div className="hidden w-40 sm:block"><Hypnogram stages={n.stages} compact /></div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function Dreams() {
  const { state, addJournal, set, toast, getExperience } = useStore();
  const [draft, setDraft] = useState('');
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="divide-y divide-white/[0.06]">
        {state.journal.length === 0 && <p className="py-6 text-[14px] text-ink">No dreams recorded yet. Your mornings will fill this journal.</p>}
        {state.journal.map((j) => {
          const e = j.experienceId ? getExperience(j.experienceId) : undefined;
          return (
            <article key={j.id} className="group flex gap-4 py-5">
              {j.image ? <Img src={j.image} alt="Morning Replay interpretation" loading="lazy" className="h-[120px] w-[80px] shrink-0 rounded-[8px] object-cover sm:h-[150px] sm:w-[100px]" /> : <div className="h-[120px] w-[80px] shrink-0 rounded-[8px] bg-surface sm:h-[150px] sm:w-[100px]" />}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-cormorant text-[26px] font-semibold leading-none">{j.title}</h3>
                  <button aria-label="Delete entry" onClick={() => { set((s) => ({ ...s, journal: s.journal.filter((x) => x.id !== j.id) })); toast('Entry deleted'); }} className="text-ink/60 opacity-0 transition hover:text-ivory group-hover:opacity-100 max-lg:opacity-100"><Trash2 size={14} /></button>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-ink">
                  <span>{fmtDate(j.date)}</span>
                  {j.vividness && <Stars n={j.vividness} />}
                  {j.mood && <span>· {j.mood}</span>}
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-ivory/80">{j.text}</p>
                {e && <div className="mt-2 text-[12px] text-ink">After {e.title}{j.image && ' · Morning Replay is an artistic interpretation'}</div>}
              </div>
            </article>
          );
        })}
      </div>
      <div className="h-fit rounded-[20px] bg-surface p-5 lg:sticky lg:top-[136px]">
        <div className="text-[15px] font-semibold">Quick entry</div>
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={4} placeholder="Anything you remember…" aria-label="Journal entry"
          className="mt-3 w-full resize-none rounded-[14px] bg-black/50 p-3 text-[14px] outline-none placeholder:text-ink/60 focus:ring-1 focus:ring-champagne/40" />
        <button className="btn-primary mt-3 w-full" disabled={!draft.trim()} onClick={() => { addJournal({ title: 'Journal entry', text: draft.trim(), saved: false }); setDraft(''); toast('Journal entry saved'); }}><Plus size={16} />Add to journal</button>
        <Link to="/morning" className="btn-ghost mt-1 w-full">This morning’s replay</Link>
      </div>
    </div>
  );
}

function Shelf({ title, children, empty, action }: { title: string; children: ReactNode[]; empty: string; action?: ReactNode }) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between"><h2 className="text-[17px] font-semibold tracking-[-0.02em]">{title}</h2>{action}</div>
      {children.length ? <div className="grid grid-cols-3 gap-x-2.5 gap-y-4 sm:grid-cols-4 lg:grid-cols-7 [&>a]:!w-full">{children}</div> : <p className="text-[14px] text-ink">{empty}</p>}
    </section>
  );
}

function Library() {
  const { state, getExperience } = useStore();
  const saved = state.saved.map(getExperience).filter(Boolean);
  const visited = [...new Set(state.nights.map((n) => n.experienceId))].map(getExperience).filter((e) => e && e.kind !== 'learn');
  return (
    <div>
      <Shelf title="Saved worlds" empty="Tap + on any experience to save it here.">
        {saved.map((e) => <ExperienceCard key={e!.id} e={e!} variant="poster" />)}
      </Shelf>
      <Shelf title="Your creations" empty="Dreams you make in EIGHT Create will live here." action={<Link to="/create" className="btn-ghost h-8 text-[13px]"><Plus size={14} />New</Link>}>
        {state.created.map((e) => <ExperienceCard key={e.id} e={e} variant="poster" />)}
      </Shelf>
      <Shelf title="Previously experienced" empty="Worlds you visit will collect here.">
        {visited.map((e) => <ExperienceCard key={e!.id} e={e!} variant="poster" />)}
      </Shelf>
      <Shelf title="Still to visit" empty="">
        {EXPERIENCES.filter((e) => e.kind === 'original' && !state.nights.some((n) => n.experienceId === e.id)).slice(0, 7).map((e) => <ExperienceCard key={e.id} e={e} variant="poster" />)}
      </Shelf>
    </div>
  );
}

function Learning() {
  const { state } = useStore();
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {SUBJECTS.map((s) => {
        const p = state.learn[s.id];
        return (
          <Link key={s.id} to={`/learn/${s.id}`} className="press flex items-center gap-3.5 rounded-[16px] bg-surface p-3">
            <Img src={s.art} alt="" className="h-14 w-14 rounded-[10px] object-cover" />
            <div className="min-w-0 flex-1"><div className="truncate text-[15px] font-medium">{s.headline}</div><div className="text-[12px] text-ink">{p ? `${p.sessions} sessions · ${p.mastered} kept` : 'Not started'}</div></div>
            <Ring value={(p?.mastered ?? 0) / 60} size={36} stroke={3}><span className="text-[10px]">{Math.round(((p?.mastered ?? 0) / 60) * 100)}</span></Ring>
          </Link>
        );
      })}
    </div>
  );
}

function Sleep({ onOpen }: { onOpen: (n: Night) => void }) {
  const { state } = useStore();
  const [offset, setOffset] = useState(0);
  const month = useMemo(() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + offset); return d; }, [offset]);
  const byDate = useMemo(() => Object.fromEntries(state.nights.map((n) => [n.date, n])), [state.nights]);
  const first = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const last14 = [...state.nights].slice(0, 14).reverse();
  const max = Math.max(...last14.map((n) => n.minutes), 480);
  const avg = state.nights.length ? state.nights.reduce((a, n) => a + n.minutes, 0) / state.nights.length : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="rounded-[20px] bg-surface p-5">
        <div className="flex items-center justify-between"><div><div className="text-[12px] text-ink">Average in bed</div><div className="text-[28px] font-semibold tabular-nums tracking-[-0.03em]">{avg ? fmtDuration(avg) : '—'}</div></div><SimTag /></div>
        <div className="mt-5 flex h-36 items-end gap-1.5">
          {last14.map((n) => (
            <button key={n.id} onClick={() => onOpen(n)} className="group flex flex-1 flex-col items-center" aria-label={`${fmtDate(n.date)}: ${fmtDuration(n.minutes)}`}>
              <motion.div initial={{ height: 0 }} animate={{ height: `${(n.minutes / max) * 130}px` }} transition={{ type: 'spring', damping: 24, stiffness: 120 }} className="w-full rounded-[5px] bg-champagne/35 group-hover:bg-champagne" />
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-ink"><span>{last14[0] && fmtDate(last14[0].date, { day: 'numeric', month: 'short' })}</span><span>Last night</span></div>
      </div>
      <div className="rounded-[20px] bg-surface p-5">
        <div className="flex items-center justify-between">
          <button aria-label="Previous month" onClick={() => setOffset((o) => o - 1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10"><ChevronLeft size={16} /></button>
          <div className="text-[15px] font-medium">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
          <button aria-label="Next month" onClick={() => setOffset((o) => Math.min(0, o + 1))} disabled={offset === 0} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10 disabled:opacity-30"><ChevronRight size={16} /></button>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] text-ink">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <div key={i}>{d}</div>)}</div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: first }).map((_, i) => <div key={`b${i}`} />)}
          {Array.from({ length: days }).map((_, i) => {
            const iso = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
            const n = byDate[iso];
            return (
              <button key={iso} disabled={!n} onClick={() => n && onOpen(n)} className={`relative aspect-square overflow-hidden rounded-[8px] text-[11px] ${n ? '' : 'text-ink/50'}`}>
                {n && <Img src={n.art} alt="" className="absolute inset-0 h-full w-full object-cover opacity-75" />}
                <span className={`relative ${n ? 'font-semibold drop-shadow' : ''}`}>{i + 1}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
