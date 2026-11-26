import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSetAmbient } from '../components/Shell';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Bookmark, Clock, Gauge, Moon, Play, Plus, Volume2, X } from 'lucide-react';
import { EXPERIENCES, INTENSITY_LABEL, SOUNDSCAPES, type Experience, type Intensity, type SoundscapeId } from '../data/catalog';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { ExperienceCard, Pill, Rail } from '../components/Cards';
import { Segmented } from '../components/Toggle';
import { Wordmark } from '../components/Logo';
import { ambient } from '../lib/audio';
import { Particles } from './Home';

export default function Detail() {
  const { id = '' } = useParams();
  const { getExperience, toggleSave, isSaved, planTonight } = useStore();
  const e = getExperience(id);
  const nav = useNavigate();
  const [intensity, setIntensity] = useState<Intensity>(e?.intensity ?? 'balanced');
  const [sound, setSound] = useState<SoundscapeId>(e?.soundscape ?? 'pad');
  const [params] = useSearchParams();
  const [trailer, setTrailer] = useState(params.get('trailer') === '1');
  const setAmbient = useSetAmbient();
  useEffect(() => { if (e) setAmbient(e.art); }, [e, setAmbient]);
  useEffect(() => { if (params.get('trailer') === '1') setTrailer(true); }, [params]);

  useEffect(() => { if (e) { setIntensity(e.intensity); setSound(e.soundscape); } }, [e?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!e) {
    return (
      <div className="px-6 pt-32 text-center">
        <div className="font-display text-4xl">This world has drifted away</div>
        <Link to="/explore" className="btn-secondary mt-6">Explore experiences</Link>
      </div>
    );
  }

  const more = EXPERIENCES.filter((x) => x.id !== e.id && (x.kind === e.kind || x.tags.some((t) => e.tags.includes(t)))).slice(0, 10);
  const tonight = () => { planTonight({ experienceId: e.id, intensity, soundscape: sound }); nav(`/tonight/${e.id}`); };

  return (
    <div>
      <section className="relative h-[68svh] min-h-[460px] overflow-hidden lg:mx-8 lg:h-[62vh] lg:min-h-[520px] lg:rounded-[28px] lg:hairline">
        <Img src={e.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-night-950 via-night-950/30 to-night-950/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-night-950/60 via-transparent to-transparent max-lg:hidden" />
        <Particles count={12} />
        <button onClick={() => (window.history.length > 2 ? nav(-1) : nav('/'))} aria-label="Back" className="absolute left-5 top-[84px] lg:top-6 grid h-10 w-10 place-items-center rounded-full glass hairline sm:left-8 lg:left-8">
          <ArrowLeft size={18} />
        </button>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-8 lg:pb-12">
          <div className="flex flex-wrap gap-2">
            <Pill>{e.category}</Pill>
            {e.illustrative && <Pill>Illustrative concept</Pill>}
          </div>
          {e.franchise && <div className="mt-4 text-[11px] font-medium uppercase tracking-[0.24em] text-white/60">{e.franchise}</div>}
          <h1 className="mt-1 max-w-3xl font-display text-[48px] leading-[0.98] text-balance sm:text-6xl lg:text-7xl">{e.title}</h1>
          <p className="mt-3 max-w-xl text-[15px] text-white/70">{e.tagline}</p>
        </div>
      </section>

      <div className="grid gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_400px] lg:gap-16 lg:px-8">
        <div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/60">
            <span className="flex items-center gap-1.5"><Clock size={14} />{e.duration} min guided · then rest</span>
            <span className="flex items-center gap-1.5"><Gauge size={14} />{INTENSITY_LABEL[intensity]}</span>
            <span className="flex items-center gap-1.5"><Volume2 size={14} />{SOUNDSCAPES[sound].name}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button className="btn-primary flex-1 whitespace-nowrap sm:flex-none" onClick={tonight}><Moon size={17} className="fill-night-950" />Experience tonight</button>
            <button className="btn-secondary max-sm:w-12 max-sm:px-0" aria-label="Trailer" onClick={() => setTrailer(true)}><Play size={16} className="fill-white" /><span className="max-sm:hidden">Trailer</span></button>
            <button className="btn-secondary w-12 px-0" onClick={() => toggleSave(e.id)} aria-label={isSaved(e.id) ? 'Remove from library' : 'Save to library'}>
              {isSaved(e.id) ? <Bookmark size={18} className="fill-white" /> : <Plus size={19} />}
            </button>
          </div>
          <p className="mt-8 max-w-2xl text-[17px] leading-[1.65] text-white/80">{e.description}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {e.tags.map((t) => <Link key={t} to={`/explore?q=${encodeURIComponent(t)}`} className="rounded-full bg-white/[0.06] px-3 py-1 text-xs text-white/60 hairline hover:text-white">{t}</Link>)}
          </div>
          {e.illustrative && (
            <p className="mt-6 max-w-2xl rounded-2xl bg-white/[0.03] p-4 text-xs leading-relaxed text-white/45 hairline">
              Illustrative concept. {e.franchise} is referenced to show the kind of licensed worlds EIGHT could one day offer. This is not a licensed partnership, and the artwork is original.
            </p>
          )}

          {/* Trailer preview tile */}
          <button onClick={() => setTrailer(true)} className="group relative mt-8 block aspect-video w-full max-w-2xl overflow-hidden rounded-2xl hairline">
            <Img src={e.art} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-[2s] group-hover:scale-105" style={{ objectPosition: '70% 50%' }} />
            <div className="absolute inset-0 bg-night-950/40" />
            <div className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full glass hairline transition group-hover:scale-110"><Play size={24} className="ml-1 fill-white" /></span>
            </div>
            <div className="absolute bottom-4 left-4 text-left">
              <div className="eyebrow">Trailer preview</div>
              <div className="text-sm text-white/80">0:20 · with {SOUNDSCAPES[sound].name.toLowerCase()}</div>
            </div>
          </button>
        </div>

        <aside className="card h-fit p-5 sm:p-6 lg:sticky lg:top-24">
          <div className="text-[15px] font-medium">Shape your night</div>
          <p className="mt-1 text-[13px] text-white/45">Applied to the simulated session.</p>
          <div className="mt-5 eyebrow">Intensity</div>
          <div className="mt-2"><Segmented value={intensity} options={['gentle', 'balanced', 'vivid'] as const} onChange={setIntensity} labels={INTENSITY_LABEL} /></div>
          <div className="mt-5 eyebrow">Atmosphere</div>
          <div className="mt-2 grid grid-cols-1 gap-1.5">
            {(Object.keys(SOUNDSCAPES) as SoundscapeId[]).map((s) => (
              <button key={s} onClick={() => setSound(s)} className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition ${sound === s ? 'bg-white/[0.12] ring-1 ring-white/30' : 'hover:bg-white/[0.05]'}`}>
                <span><span className="block text-[14px]">{SOUNDSCAPES[s].name}</span><span className="block text-xs text-white/45">{SOUNDSCAPES[s].blurb}</span></span>
                {sound === s && <span className="h-2 w-2 rounded-full bg-lumen" />}
              </button>
            ))}
          </div>
          <button className="btn-primary mt-6 w-full" onClick={tonight}>Experience tonight</button>
        </aside>
      </div>

      {more.length > 0 && <Rail title="More like this">{more.map((m) => <ExperienceCard key={m.id} e={m} />)}</Rail>}

      <Trailer open={trailer} e={e} sound={sound} onClose={() => setTrailer(false)} onTonight={() => { setTrailer(false); tonight(); }} />
    </div>
  );
}

function Trailer({ open, e, sound, onClose, onTonight }: { open: boolean; e: Experience; sound: SoundscapeId; onClose: () => void; onTonight: () => void }) {
  const [line, setLine] = useState(0);
  const lines = e.trailer;
  useEffect(() => {
    if (!open) return;
    setLine(0);
    ambient.play(sound);
    const t = window.setInterval(() => setLine((l) => l + 1), 3600);
    return () => { window.clearInterval(t); ambient.stop(); };
  }, [open, sound]);
  const done = line >= lines.length;
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
          <motion.img src={e.art} alt="" className="absolute inset-0 h-full w-full object-cover"
            initial={{ scale: 1.25, opacity: 0, x: '3%' }} animate={{ scale: 1.05, opacity: done ? 0.35 : 0.9, x: '-3%' }} transition={{ duration: 18, ease: 'linear', opacity: { duration: 2 } }} />
          <div className="absolute inset-x-0 top-0 h-[12vh] bg-black" />
          <div className="absolute inset-x-0 bottom-0 h-[12vh] bg-black" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
          <button onClick={onClose} aria-label="Close trailer" className="absolute right-5 top-[calc(env(safe-area-inset-top)+36px)] z-10 grid h-10 w-10 place-items-center rounded-full glass hairline"><X size={18} /></button>
          <div className="absolute inset-0 flex items-center justify-center px-8 text-center">
            <AnimatePresence mode="wait">
              {!done ? (
                <motion.p key={line} initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 1.2 }}
                  className="font-display text-4xl italic text-white sm:text-6xl">{lines[line]}</motion.p>
              ) : (
                <motion.div key="end" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4 }}>
                  <Wordmark size="lg" />
                  <h2 className="mt-6 font-display text-5xl sm:text-7xl">{e.title}</h2>
                  <button className="btn-primary mt-8" onClick={onTonight}>Experience tonight</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="absolute bottom-[calc(12vh+16px)] left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.2em] text-white/40">Trailer preview · concept</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
