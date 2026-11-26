import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark, Info, Moon, Play, Plus, Sparkles } from 'lucide-react';
import { EXPERIENCES, LIVE_EVENTS, SUBJECTS, INTENSITY_LABEL } from '../data/catalog';
import { useSetAmbient } from '../components/Shell';
import { AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useStore } from '../state/store';
import { CreatedBadge, ExperienceCard, LiveBadge, Pill, Rail } from '../components/Cards';
import { Img } from '../components/Img';
import { useCountdown, fmtCountdown } from '../lib/time';
import type { LiveEvent } from '../data/catalog';

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Still awake';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function Particles({ count = 18 }: { count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="absolute h-[3px] w-[3px] rounded-full bg-white/70 blur-[0.5px]"
          style={{ left: `${(i * 53) % 100}%`, top: `${30 + ((i * 37) % 60)}%`, animation: `drift ${9 + (i % 5) * 2}s linear ${-(i * 1.3)}s infinite`, opacity: 0.5 }} />
      ))}
    </div>
  );
}

export default function Home() {
  const { state, getExperience } = useStore();
  const byId = (id: string) => EXPERIENCES.find((e) => e.id === id)!;

  const trending = ['city-above-clouds', 'hogwarts', 'midnight-kyoto', 'interstellar', 'infinite-ocean', 'aurora-fjord', 'library-of-dreams'].map(byId);
  const blockbusters = EXPERIENCES.filter((e) => e.illustrative);
  const originals = EXPERIENCES.filter((e) => e.kind === 'original');
  const destinations = EXPERIENCES.filter((e) => e.kind === 'destination');
  const continueItems = [
    { e: byId('middleearth'), p: 43, label: 'Night 3 of 7' },
    { e: byId('starwars'), p: 25, label: 'Night 2 of 8' },
    ...state.nights.slice(0, 3).map((n) => ({ e: getExperience(n.experienceId), p: 100, label: 'Experienced' })).filter((x) => x.e && x.e.kind !== 'learn'),
  ].filter((x, i, arr) => x.e && arr.findIndex((y) => y.e!.id === x.e!.id) === i);

  return (
    <div>
      <Hero />

      {state.tonight && (
        <TonightBanner />
      )}

      <Rail title="Trending tonight" subtitle="What the EIGHT community is dreaming about">
        {trending.map((e) => <ExperienceCard key={e.id} e={e} />)}
      </Rail>

      <Rail title="Continue your journey">
        {continueItems.map(({ e, p, label }) => (
          <div key={e!.id} className="shrink-0">
            <ExperienceCard e={e!} progress={p} />
            <div className="mt-2 px-1 text-xs text-white/45">{label}</div>
          </div>
        ))}
      </Rail>

      <Rail title="Blockbuster worlds" subtitle="Illustrative future licensing concepts · not licensed partnerships" action={<Link to="/explore?filter=Movies+%26+Series" className="btn-ghost h-8 shrink-0 whitespace-nowrap px-3 text-[13px]">See all</Link>}>
        {blockbusters.map((e) => <ExperienceCard key={e.id} e={e} variant="poster" />)}
      </Rail>

      <Rail title="Live tonight" subtitle="EIGHT Live · simulated schedule" action={<Link to="/live" className="btn-ghost h-8 shrink-0 whitespace-nowrap px-3 text-[13px]">See all</Link>}>
        {LIVE_EVENTS.map((ev) => <LiveCard key={ev.id} ev={ev} />)}
      </Rail>

      <Rail title="Learn something new" subtitle="Practise awake, reinforce overnight" action={<Link to="/learn" className="btn-ghost h-8 shrink-0 whitespace-nowrap px-3 text-[13px]">See all</Link>}>
        {SUBJECTS.map((s) => (
          <Link key={s.id} to={`/learn/${s.id}`} className="group relative block aspect-square w-[40vw] shrink-0 snap-start overflow-hidden rounded-2xl hairline sm:w-[200px]">
            <Img src={s.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-night-950/95 via-night-950/20 to-transparent" />
            <div className="absolute bottom-3.5 left-3.5">
              <div className="font-display text-2xl leading-none">{s.name}</div>
              <div className="mt-1 text-[11px] text-white/55">{s.native ?? s.unit}</div>
            </div>
            {state.learn[s.id] && <div className="absolute right-3 top-3"><Pill>{state.learn[s.id].mastered} learned</Pill></div>}
          </Link>
        ))}
      </Rail>

      <Rail title="EIGHT Originals" subtitle="Worlds you can only visit here">
        {originals.map((e) => <ExperienceCard key={e.id} e={e} variant="wide" />)}
      </Rail>

      <Rail title="Extraordinary destinations">
        {destinations.map((e) => <ExperienceCard key={e.id} e={e} />)}
      </Rail>

      <Rail title="Created for you" subtitle="Personalised worlds from EIGHT Create">
        <Link to="/create" className="group relative flex aspect-[16/10] w-[68vw] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl p-4 hairline xs:w-[62vw] sm:w-[300px] lg:w-[320px]">
          <Img src={EXPERIENCES[7].art} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 blur-[2px] transition group-hover:opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/40 to-transparent" />
          <div className="relative">
            <div className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-white text-night-950"><Sparkles size={18} /></div>
            <div className="font-display text-[24px] leading-tight">Create a dream</div>
            <div className="text-[13px] text-white/60">Describe anywhere. We’ll build it.</div>
          </div>
        </Link>
        {state.created.map((e) => <ExperienceCard key={e.id} e={e} badge={<CreatedBadge />} />)}
        {state.created.length === 0 && ['create_meadow', 'create_train'].map((k, i) => (
          <Link key={k} to="/create" className="relative block aspect-[16/10] w-[68vw] shrink-0 snap-start overflow-hidden rounded-2xl hairline xs:w-[62vw] sm:w-[300px] lg:w-[320px]">
            <Img src={`/art/${k}.webp`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-night-950/95 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <div className="mb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">Suggested for you</div>
              <div className="font-display text-[22px] leading-tight">{i === 0 ? 'The Firefly Meadow' : 'The Night Train North'}</div>
            </div>
          </Link>
        ))}
      </Rail>

      <footer className="mx-5 mt-16 border-t border-white/[0.06] pt-6 text-xs leading-relaxed text-white/35 sm:mx-8 lg:mx-8">
        EIGHT by Calm is a speculative concept prototype. Sleep sensing, dream cues and device data are simulated. Franchise titles are illustrative concepts only and do not represent licensed partnerships.
      </footer>
    </div>
  );
}

function TonightBanner() {
  const { state, getExperience } = useStore();
  const e = state.tonight && getExperience(state.tonight.experienceId);
  if (!e) return null;
  return (
    <div className="px-5 pt-6 sm:px-8 lg:px-8">
      <Link to={`/tonight/${e.id}`} className="flex items-center gap-4 rounded-2xl bg-white/[0.05] p-3 pr-5 hairline transition hover:bg-white/[0.08]">
        <Img src={e.art} alt="" className="h-14 w-20 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Planned for tonight</div>
          <div className="truncate text-[15px] font-medium">{e.title}</div>
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-night-950"><Play size={16} className="ml-0.5 fill-night-950" /></span>
      </Link>
    </div>
  );
}

export function LiveCard({ ev, large = false }: { ev: LiveEvent; large?: boolean }) {
  const left = useCountdown(ev.offsetMinutes);
  return (
    <Link to={`/live#${ev.id}`} className={`group relative block shrink-0 snap-start overflow-hidden rounded-2xl hairline ${large ? 'aspect-[16/10] w-full' : 'aspect-[16/10] w-[68vw] xs:w-[62vw] sm:w-[300px] lg:w-[320px]'}`}>
      <Img src={ev.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-night-950/95 via-night-950/25 to-transparent" />
      <div className="absolute left-3 top-3 flex gap-1.5">
        {ev.status === 'live' ? <LiveBadge label="Live · simulated" /> : <Pill>{fmtCountdown(left)}</Pill>}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-4">
        <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">{ev.competition}</div>
        <div className="font-display text-[22px] leading-tight">{ev.title}</div>
      </div>
    </Link>
  );
}

const FEATURED = ['pandora', 'city-above-clouds', 'interstellar', 'midnight-kyoto', 'hogwarts'];

function Hero() {
  const { state, toggleSave, isSaved } = useStore();
  const nav = useNavigate();
  const setAmbient = useSetAmbient();
  const items = FEATURED.map((id) => EXPERIENCES.find((e) => e.id === id)!);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const f = items[i];

  useEffect(() => { setAmbient(f.art); }, [f.art, setAmbient]);
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % items.length), 9000);
    return () => window.clearTimeout(t);
  }, [i, paused, items.length]);

  return (
    <>
      <div className="hidden px-8 pb-5 lg:block">
        <div className="eyebrow">{greeting()}, {state.name}</div>
        <h1 className="mt-1.5 font-display text-5xl leading-none">What will you experience tonight?</h1>
      </div>
      <section onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        className="relative h-[86svh] min-h-[600px] w-full overflow-hidden bg-night-900 lg:mx-8 lg:h-[64vh] lg:min-h-[540px] lg:w-auto lg:rounded-[28px] lg:hairline">
        <AnimatePresence initial={false}>
          <motion.div key={f.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: 'easeInOut' }}>
            <Img src={f.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/30 to-night-950/40 lg:via-night-950/10 lg:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-night-950/80 via-night-950/20 to-transparent max-sm:hidden" />
        <Particles />
        <div className="absolute inset-x-0 top-[96px] px-5 sm:px-8 lg:hidden">
          <div className="eyebrow">{greeting()}, {state.name}</div>
          <h1 className="mt-2 max-w-[14ch] font-display text-[30px] leading-[1.02] text-balance sm:text-5xl">What will you experience tonight?</h1>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-7 sm:px-8 lg:px-12 lg:pb-12">
          <AnimatePresence mode="wait">
            <motion.div key={f.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="light">{i === 0 ? 'Featured tonight' : f.category}</Pill>
                {f.illustrative && <Pill>Illustrative concept</Pill>}
              </div>
              {f.franchise && <div className="mt-4 text-[11px] font-medium uppercase tracking-[0.24em] text-white/60">{f.franchise}</div>}
              <h2 className={`${f.franchise ? 'mt-1' : 'mt-4'} font-display text-[36px] leading-[1.02] sm:text-5xl lg:text-[60px]`}>{f.title}</h2>
              <div className="mt-3 flex flex-wrap items-center gap-x-2 text-[13px] text-white/60">
                <span>{f.duration} min</span><span className="text-white/25">·</span><span>{INTENSITY_LABEL[f.intensity]}</span><span className="text-white/25">·</span><span>{f.tags.slice(0, 2).join(', ')}</span>
              </div>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/75 max-sm:line-clamp-2">{f.tagline} {f.description.split('.')[0]}.</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 flex items-center gap-2.5">
            <button className="btn-primary" onClick={() => nav(`/tonight/${f.id}`)}><Moon size={17} className="fill-night-950" />Experience tonight</button>
            <Link to={`/experience/${f.id}`} className="btn-secondary w-12 px-0 sm:w-auto sm:px-5" aria-label="Details"><Info size={18} /><span className="max-sm:hidden">Details</span></Link>
            <button onClick={() => toggleSave(f.id)} className="btn-secondary w-12 px-0" aria-label={isSaved(f.id) ? 'Remove from saved' : 'Save'}>
              {isSaved(f.id) ? <Bookmark size={18} className="fill-white" /> : <Plus size={19} />}
            </button>
          </div>
          <div className="mt-6 flex gap-1.5 lg:hidden">
            {items.map((x, k) => (
              <button key={x.id} aria-label={`Show ${x.title}`} onClick={() => setI(k)} className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/20">
                {k === i && <motion.span key={`${i}-${paused}`} className="absolute inset-y-0 left-0 bg-white" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: paused ? 0 : 9, ease: 'linear' }} />}
                {k < i && <span className="absolute inset-0 bg-white/70" />}
              </button>
            ))}
          </div>
        </div>
        {/* Desktop thumbnail switcher */}
        <div className="absolute right-8 top-1/2 hidden -translate-y-1/2 flex-col gap-2.5 lg:flex">
          {items.map((x, k) => (
            <button key={x.id} onClick={() => setI(k)} aria-label={`Show ${x.title}`}
              className={`group relative h-[62px] w-[104px] overflow-hidden rounded-xl transition duration-500 ${k === i ? 'ring-2 ring-white' : 'opacity-60 ring-1 ring-white/15 hover:opacity-100'}`}>
              <Img src={x.art} alt="" className="h-full w-full object-cover" />
              {k === i && <motion.span key={`${i}-${paused}`} className="absolute bottom-0 left-0 h-[3px] bg-white" initial={{ width: 0 }} animate={{ width: paused ? '0%' : '100%' }} transition={{ duration: paused ? 0 : 9, ease: 'linear' }} />}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
