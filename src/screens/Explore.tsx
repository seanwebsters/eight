import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { GraduationCap, Radio, Search, X } from 'lucide-react';
import { EXPERIENCES, LIVE_EVENTS, SUBJECTS, learnExperience, liveExperience, type Experience, type Intensity } from '../data/catalog';
import { useStore } from '../state/store';
import { CreatedBadge, ExperienceCard, LiveBadge } from '../components/Cards';
import { Img } from '../components/Img';
import { ART } from '../data/art';

const FILTERS = ['All', 'Movies & Series', 'EIGHT Originals', 'Destinations', 'Live', 'Learn', 'Created', 'Saved'] as const;
type Filter = (typeof FILTERS)[number];
const INTENSITIES: (Intensity | 'any')[] = ['any', 'gentle', 'balanced', 'vivid'];

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const filter = (params.get('filter') as Filter) || 'All';
  const intensity = (params.get('intensity') as Intensity | 'any') || 'any';
  const { state } = useStore();

  const update = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (!v || v === 'All' || v === 'any') next.delete(k); else next.set(k, v);
    setParams(next, { replace: true });
  };

  const all: Experience[] = useMemo(() => [
    ...EXPERIENCES,
    ...state.created,
    ...LIVE_EVENTS.map(liveExperience),
    ...SUBJECTS.map(learnExperience),
  ], [state.created]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((e) => {
      if (filter === 'Movies & Series' && !(e.kind === 'film' || e.kind === 'series')) return false;
      if (filter === 'EIGHT Originals' && e.kind !== 'original') return false;
      if (filter === 'Destinations' && e.kind !== 'destination') return false;
      if (filter === 'Live' && e.kind !== 'live') return false;
      if (filter === 'Learn' && e.kind !== 'learn') return false;
      if (filter === 'Created' && e.kind !== 'created') return false;
      if (filter === 'Saved' && !state.saved.includes(e.id)) return false;
      if (intensity !== 'any' && e.intensity !== intensity) return false;
      if (!needle) return true;
      return [e.title, e.franchise, e.tagline, e.category, ...e.tags].join(' ').toLowerCase().includes(needle);
    });
  }, [all, q, filter, intensity, state.saved]);

  const linkFor = (e: Experience) => (e.kind === 'live' ? `/live#${e.id.replace('live-', '')}` : e.kind === 'learn' ? `/learn/${e.id.replace('learn-', '')}` : undefined);
  const showNotice = results.some((r) => r.illustrative);

  return (
    <div className="px-5 pt-[84px] sm:px-8 lg:px-14 lg:pt-[104px]">
      <h1 className="font-display text-[34px] leading-none sm:text-5xl">Explore</h1>
      <p className="mt-2 text-[14px] text-white/50">{EXPERIENCES.length + state.created.length + LIVE_EVENTS.length + SUBJECTS.length} experiences for the sleeping mind</p>

      <div className="relative mt-6 max-w-2xl lg:hidden">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          value={q}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Worlds, films, places, feelings…"
          aria-label="Search experiences"
          className="h-12 w-full rounded-2xl bg-white/[0.06] pl-11 pr-11 text-[15px] text-white placeholder:text-white/35 outline-none hairline focus:bg-white/[0.09] focus:ring-1 focus:ring-lumen/50"
        />
        {q && <button aria-label="Clear search" onClick={() => update('q', '')} className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/10"><X size={14} /></button>}
      </div>

      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:px-0">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => update('filter', f)} className={`chip ${filter === f ? 'chip-active' : ''}`}>
            {f}{f === 'Saved' && state.saved.length > 0 && <span className="opacity-60">{state.saved.length}</span>}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3 text-[13px] text-white/45">
        <span>Intensity</span>
        <div className="flex gap-1">
          {INTENSITIES.map((i) => (
            <button key={i} onClick={() => update('intensity', i)} className={`rounded-full px-3 py-1 capitalize transition ${intensity === i ? 'bg-white/15 text-white' : 'hover:text-white'}`}>{i}</button>
          ))}
        </div>
      </div>

      {filter === 'All' && !q && (
        <div className="mt-7 grid grid-cols-2 gap-3 lg:max-w-3xl">
          <Link to="/live" className="group relative h-28 overflow-hidden rounded-2xl hairline sm:h-36">
            <Img src={ART.football} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-night-950/90 to-transparent" />
            <div className="absolute bottom-4 left-4"><Radio size={18} className="mb-2" /><div className="font-display text-2xl leading-none">EIGHT Live</div></div>
          </Link>
          <Link to="/learn" className="group relative h-28 overflow-hidden rounded-2xl hairline sm:h-36">
            <Img src={ART.japan} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-night-950/90 to-transparent" />
            <div className="absolute bottom-4 left-4"><GraduationCap size={18} className="mb-2" /><div className="font-display text-2xl leading-none">EIGHT Learn</div></div>
          </Link>
        </div>
      )}

      {showNotice && (
        <p className="mt-6 text-xs text-white/40">Franchise experiences are illustrative future licensing concepts and do not represent licensed partnerships.</p>
      )}

      <motion.div layout className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        <AnimatePresence>
          {results.map((e) => (
            <motion.div key={e.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }} className="[&>a]:!w-full">
              <ExperienceCard e={e} variant="tile" to={linkFor(e)} badge={e.kind === 'live' ? <LiveBadge label="Live" /> : e.kind === 'created' ? <CreatedBadge /> : undefined} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {results.length === 0 && (
        <div className="py-20 text-center">
          <div className="font-display text-3xl">Nothing here yet</div>
          <p className="mt-2 text-sm text-white/50">{filter === 'Saved' ? 'Save experiences and they’ll appear here.' : 'Try another word, or dream it up in Create.'}</p>
          <Link to="/create" className="btn-secondary mt-6">Create “{q || 'a new world'}”</Link>
        </div>
      )}
    </div>
  );
}
