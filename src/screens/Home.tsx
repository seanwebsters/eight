import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Bookmark, Info, Play, Plus, Sparkles } from 'lucide-react';
import { EXPERIENCES, LIVE_EVENTS, SUBJECTS, INTENSITY_LABEL, type Experience, type LiveEvent } from '../data/catalog';
import { useStore } from '../state/store';
import { CreatedBadge, ExperienceCard, Rail } from '../components/Cards';
import { Img } from '../components/Img';
import { TitleTreatment } from '../components/TitleTreatment';
import { useCountdown, fmtCountdown, clock, eventTime } from '../lib/time';
import { Ring } from './Learn';
import { ART } from '../data/art';

export function Particles({ count = 14 }: { count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="absolute h-[2px] w-[2px] rounded-full bg-ivory/70"
          style={{ left: `${(i * 53) % 100}%`, top: `${30 + ((i * 37) % 60)}%`, animation: `drift ${10 + (i % 5) * 2}s linear ${-(i * 1.3)}s infinite`, opacity: 0.4 }} />
      ))}
    </div>
  );
}

const byId = (id: string) => EXPERIENCES.find((e) => e.id === id)!;
const FEATURED = ['pandora', 'city-above-clouds', 'interstellar', 'midnight-kyoto', 'hogwarts'];
const TABS = ['For You', 'Movies', 'Series', 'Live', 'Learn', 'Worlds'] as const;
type Tab = (typeof TABS)[number];

export const PLACES: Record<string, string> = {
  'aurora-fjord': 'Lofoten, Norway', 'moon-lagoon': 'Baa Atoll, Maldives', 'paris-rain': 'Le Marais, Paris', 'venice-blue': 'Cannaregio, Venice',
  'amalfi-dusk': 'Positano, Italy', earthrise: 'Sea of Tranquillity', 'snow-cabin': 'Lapland, Finland', 'zen-garden': 'Higashiyama, Kyoto',
  'ice-cave': 'Vatnajökull, Iceland', savanna: 'Maasai Mara, Kenya',
};

export default function Home() {
  const [tab, setTab] = useState<Tab>('For You');
  const tabsRef = useRef<HTMLDivElement>(null);
  const pick = (t: Tab) => {
    setTab(t);
    const el = tabsRef.current;
    if (el && el.getBoundingClientRect().top < 60) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 56, behavior: 'smooth' });
  };
  return (
    <div>
      <Hero />
      <div ref={tabsRef} className="sticky top-[calc(env(safe-area-inset-top)+64px)] z-30 -mt-1 bg-black/90 pb-2.5 pt-2.5 backdrop-blur-2xl lg:top-[72px] lg:bg-black/85">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 sm:px-8 lg:px-14" role="tablist" aria-label="Categories">
          {TABS.map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => pick(t)}
              className={`press relative h-9 shrink-0 rounded-full px-4 text-[14px] font-medium transition-colors ${tab === t ? 'text-black' : 'text-ink hover:text-ivory'}`}>
              {tab === t && <motion.span layoutId="homeTab" className="absolute inset-0 rounded-full bg-ivory" transition={{ type: 'spring', damping: 32, stiffness: 420 }} />}
              <span className="relative">{t}</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
          {tab === 'For You' ? <ForYou /> : <CategoryGrid tab={tab} />}
        </motion.div>
      </AnimatePresence>
      <footer className="mx-5 mt-16 border-t border-white/[0.06] pt-5 text-[11px] leading-relaxed text-ink/70 sm:mx-8 lg:mx-14">
        EIGHT by Calm is a concept prototype. Sleep sensing, dream cues and device data are simulated. Franchise titles are illustrative future licensing concepts, not licensed partnerships.
      </footer>
    </div>
  );
}

function Hero() {
  const { toggleSave, isSaved } = useStore();
  const nav = useNavigate();
  const items = FEATURED.map(byId);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const f = items[i];
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 120]);
  const fade = useTransform(scrollY, [0, 420], [1, 0.25]);

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % items.length), 8000);
    return () => window.clearTimeout(t);
  }, [i, paused, items.length]);

  const chips = [f.franchise ? 'Concept' : null, f.tags[0], `${f.duration} min`, INTENSITY_LABEL[f.intensity]].filter(Boolean) as string[];

  return (
    <section onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="relative h-[60svh] min-h-[480px] w-full overflow-hidden lg:h-[86vh] lg:min-h-[620px]">
      <motion.div className="absolute inset-0" style={{ y }}>
        <AnimatePresence initial={false}>
          <motion.div key={f.id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}>
            <Img src={f.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent" />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-black/75 via-black/20 to-transparent lg:block" />

      <motion.div style={{ opacity: fade }} className="absolute inset-x-0 bottom-0 px-5 pb-5 sm:px-8 lg:px-14 lg:pb-16">
        <AnimatePresence mode="wait">
          <motion.div key={f.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="max-w-[640px]">
            <TitleTreatment e={f} size="xl" />
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              {chips.map((c) => <span key={c} className="tag">{c}</span>)}
            </div>
            <p className="mt-3 hidden max-w-md text-[15px] leading-relaxed text-ivory/75 lg:block">{f.tagline}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-5 flex items-center gap-2.5">
          <button className="btn-primary flex-1 sm:flex-none sm:px-7" onClick={() => nav(`/tonight/${f.id}`)}><Play size={16} className="fill-black" />Experience tonight</button>
          <button onClick={() => toggleSave(f.id)} className="btn-icon" aria-label={isSaved(f.id) ? 'Remove from library' : 'Add to library'}>
            {isSaved(f.id) ? <Bookmark size={18} className="fill-champagne text-champagne" /> : <Plus size={20} />}
          </button>
          <Link to={`/experience/${f.id}`} className="btn-icon" aria-label="More information"><Info size={19} /></Link>
          <div className="ml-auto hidden items-center gap-2 lg:flex">
            {items.map((x, k) => (
              <button key={x.id} onClick={() => setI(k)} aria-label={`Show ${x.title}`} className={`relative h-[52px] w-[92px] overflow-hidden rounded-[10px] transition duration-500 ${k === i ? 'ring-2 ring-ivory' : 'opacity-50 hover:opacity-90'}`}>
                <Img src={x.art} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex justify-center gap-1.5 lg:hidden" aria-hidden>
          {items.map((x, k) => <span key={x.id} className={`h-[5px] rounded-full transition-all duration-500 ${k === i ? 'w-4 bg-ivory' : 'w-[5px] bg-ivory/30'}`} />)}
        </div>
      </motion.div>
      {f.illustrative && <div className="absolute right-5 top-[calc(env(safe-area-inset-top)+74px)] text-[10px] text-ivory/50 lg:right-14 lg:top-[92px]">Illustrative concept · not a licensed partnership</div>}
    </section>
  );
}

function ForYou() {
  const { state, getExperience } = useStore();
  const trending = ['city-above-clouds', 'hogwarts', 'midnight-kyoto', 'interstellar', 'infinite-ocean', 'jurassic', 'library-of-dreams', 'dune', 'aurora-fjord', 'last-lighthouse'].map(byId);
  const blockbusters = EXPERIENCES.filter((e) => e.illustrative);
  const originals = EXPERIENCES.filter((e) => e.kind === 'original');
  const destinations = EXPERIENCES.filter((e) => e.kind === 'destination');
  const continueItems = [
    { e: byId('middleearth'), p: 43, label: 'Night 3 of 7 · 52 min left' },
    { e: byId('starwars'), p: 25, label: 'Night 2 of 8 · 79 min left' },
    ...state.nights.slice(0, 4).map((n) => ({ e: getExperience(n.experienceId), p: 100, label: 'Experienced ' + new Date(n.date + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) })),
  ].filter((x, k, arr) => x.e && x.e.kind !== 'learn' && arr.findIndex((y) => y.e?.id === x.e!.id) === k);

  return (
    <div>
      {state.tonight && <TonightBanner />}

      <Rail title="Trending tonight" subtitle="Top 10 on EIGHT this week">
        {trending.map((e, k) => <ExperienceCard key={e.id} e={e} variant="ranked" rank={k + 1} />)}
      </Rail>

      <Rail title="Continue your journey">
        {continueItems.map(({ e, p, label }) => <ExperienceCard key={e!.id} e={e!} progress={p} label={label} />)}
      </Rail>

      <Rail title="Blockbuster worlds" subtitle="Illustrative future licensing concepts" to="/explore?filter=Movies+%26+Series">
        {blockbusters.map((e) => <ExperienceCard key={e.id} e={e} variant="poster" />)}
      </Rail>

      <Rail title="Live tonight" subtitle="Simulated schedule · speculative future capability" to="/live">
        {LIVE_EVENTS.map((ev) => <LiveCard key={ev.id} ev={ev} />)}
      </Rail>

      <Rail title="EIGHT Originals" subtitle="Worlds you can only visit here">
        {originals.map((e) => <ExperienceCard key={e.id} e={e} variant="wide" />)}
      </Rail>

      <Rail title="Learn something new" subtitle="Practise awake · reinforce overnight" to="/learn">
        {SUBJECTS.map((s) => <SubjectSquare key={s.id} id={s.id} />)}
      </Rail>

      <Rail title="Extraordinary destinations" to="/explore?filter=Destinations">
        {destinations.map((e) => <ExperienceCard key={e.id} e={e} label={PLACES[e.id]} />)}
      </Rail>

      <Rail title="Created for you" subtitle="Personal worlds from EIGHT Create">
        <Link to="/create" className="press group relative block aspect-square w-[38vw] shrink-0 snap-start overflow-hidden rounded-[14px] bg-surface sm:w-[180px] lg:w-[200px]">
          <Img src={ART.create_meadow} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-700 group-hover:scale-105 group-hover:opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute inset-x-3 bottom-3">
            <span className="mb-2 grid h-9 w-9 place-items-center rounded-full bg-champagne text-black"><Sparkles size={16} /></span>
            <div className="text-[15px] font-semibold leading-tight">Create a dream</div>
            <div className="text-[12px] text-ink">Anywhere you can imagine</div>
          </div>
        </Link>
        {state.created.map((e) => <ExperienceCard key={e.id} e={e} variant="square" badge={<CreatedBadge />} label="Your creation" />)}
        {state.created.length < 2 && [['create_train', 'The Night Train North'], ['create_palace', 'The Glass Palace']].map(([k, t]) => (
          <Link key={k} to="/create" className="press group block w-[38vw] shrink-0 snap-start sm:w-[180px] lg:w-[200px]">
            <div className="relative aspect-square overflow-hidden rounded-[14px] bg-surface"><Img src={`/art/${k}.webp`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>
            <div className="mt-2 px-0.5"><div className="truncate text-[14px] font-medium">{t}</div><div className="text-[12px] text-ink">Suggested for you</div></div>
          </Link>
        ))}
      </Rail>
    </div>
  );
}

function SubjectSquare({ id }: { id: string }) {
  const { state } = useStore();
  const s = SUBJECTS.find((x) => x.id === id)!;
  const p = state.learn[s.id];
  return (
    <Link to={`/learn/${s.id}`} className="press group block w-[38vw] shrink-0 snap-start sm:w-[180px] lg:w-[200px]">
      <div className="relative aspect-square overflow-hidden rounded-[14px] bg-surface">
        <Img src={s.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 font-cormorant text-[24px] font-semibold leading-none">{s.native ?? s.name}</div>
        {p && <div className="absolute right-2 top-2"><Ring value={p.mastered / 60} size={30} stroke={2.5}><span className="text-[9px]">{p.mastered}</span></Ring></div>}
      </div>
      <div className="mt-2 px-0.5"><div className="truncate text-[14px] font-medium">{s.headline}</div><div className="text-[12px] text-ink">{s.kind === 'language' ? `${s.level} · ${s.cards.length} phrases tonight` : s.unit}</div></div>
    </Link>
  );
}

function TonightBanner() {
  const { state, getExperience } = useStore();
  const e = state.tonight && getExperience(state.tonight.experienceId);
  if (!e) return null;
  return (
    <div className="px-5 pt-5 sm:px-8 lg:px-14">
      <Link to={`/tonight/${e.id}`} className="press flex items-center gap-3.5 rounded-[18px] bg-surface p-2.5 pr-4 lg:max-w-xl">
        <Img src={e.art} alt="" className="h-14 w-[84px] rounded-[10px] object-cover" />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-medium text-champagne">Tonight</div>
          <div className="truncate text-[15px] font-medium">{e.title}</div>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-champagne text-black"><Play size={15} className="ml-0.5 fill-black" /></span>
      </Link>
    </div>
  );
}

export function LiveCard({ ev, wide = false }: { ev: LiveEvent; wide?: boolean }) {
  const left = useCountdown(ev.offsetMinutes);
  const live = ev.status === 'live';
  return (
    <Link to={`/live#${ev.id}`} className={`press group block shrink-0 snap-start ${wide ? 'w-full' : 'w-[64vw] xs:w-[60vw] sm:w-[300px] lg:w-[340px]'}`}>
      <div className="relative aspect-video overflow-hidden rounded-[14px] bg-surface">
        <Img src={ev.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="absolute bottom-2.5 left-3 right-3 font-bebas text-[26px] leading-none tracking-[0.02em]">{ev.title}</div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
        <span className="truncate text-[12px] text-ink">{ev.competition}</span>
        {live ? (
          <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-[#ff453a]"><span className="live-dot h-1.5 w-1.5 rounded-full bg-[#ff453a]" />LIVE</span>
        ) : (
          <span className="shrink-0 text-[12px] font-medium tabular-nums text-ivory/85">{left < 86400000 ? fmtCountdown(left) : clock(eventTime(ev.offsetMinutes))}</span>
        )}
      </div>
    </Link>
  );
}

function CategoryGrid({ tab }: { tab: Exclude<Tab, 'For You'> }) {
  if (tab === 'Live') {
    return (
      <div className="grid gap-x-3 gap-y-5 px-5 pt-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 lg:px-14 xl:grid-cols-4">
        {LIVE_EVENTS.map((ev) => <LiveCard key={ev.id} ev={ev} wide />)}
        <Link to="/live" className="btn-secondary mt-2 sm:col-span-2 lg:col-span-3 xl:col-span-4">Open EIGHT Live</Link>
      </div>
    );
  }
  if (tab === 'Learn') {
    return (
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 px-5 pt-4 sm:grid-cols-3 sm:px-8 lg:grid-cols-5 lg:px-14 [&>a]:!w-full">
        {SUBJECTS.map((s) => <SubjectSquare key={s.id} id={s.id} />)}
      </div>
    );
  }
  const list: Experience[] =
    tab === 'Movies' ? EXPERIENCES.filter((e) => e.kind === 'film')
      : tab === 'Series' ? EXPERIENCES.filter((e) => e.kind === 'series' || e.tags.includes('Series'))
        : EXPERIENCES.filter((e) => e.kind === 'original' || e.kind === 'destination');
  const poster = tab !== 'Worlds';
  return (
    <div>
      {tab !== 'Worlds' && <p className="px-5 pt-3 text-[12px] text-ink sm:px-8 lg:px-14">{tab === 'Series' ? 'Multi-night journeys that continue where you left off.' : 'Illustrative future licensing concepts. Artwork is original.'}</p>}
      <div className={`grid gap-x-3 gap-y-5 px-5 pt-4 sm:px-8 lg:px-14 [&>a]:!w-full ${poster ? 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'}`}>
        {list.map((e) => <ExperienceCard key={e.id} e={e} variant={poster ? 'poster' : 'tile'} label={PLACES[e.id]} />)}
      </div>
    </div>
  );
}
