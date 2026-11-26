import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Bookmark, Play, Plus, Share, X } from 'lucide-react';
import { EXPERIENCES, INTENSITY_LABEL, SOUNDSCAPES, type Experience, type Intensity, type SoundscapeId } from '../data/catalog';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { ExperienceCard, Rail } from '../components/Cards';
import { TitleTreatment } from '../components/TitleTreatment';
import { HeroArt } from '../components/HeroArt';
import { Segmented } from '../components/Toggle';
import { Wordmark } from '../components/Logo';
import { ambient } from '../lib/audio';
import { PLACES } from './Home';

const ATMOS: Record<SoundscapeId, string> = { rain: 'Warm rain', ocean: 'Ocean', forest: 'Night forest', space: 'Deep space', pad: 'Dream pad' };

export default function Detail() {
  const { id = '' } = useParams();
  const { getExperience, toggleSave, isSaved, planTonight, toast, state } = useStore();
  const e = getExperience(id);
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [intensity, setIntensity] = useState<Intensity>(e?.intensity ?? 'balanced');
  const [sound, setSound] = useState<SoundscapeId>(e?.soundscape ?? 'pad');
  const [trailer, setTrailer] = useState(params.get('trailer') === '1');
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, 160]);
  const scale = useTransform(scrollY, [0, 700], [1, 1.08]);

  useEffect(() => { if (e) { setIntensity(e.intensity); setSound(e.soundscape); } }, [e?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (params.get('trailer') === '1') setTrailer(true); }, [params]);

  const related = useMemo(() => !e ? [] : EXPERIENCES.filter((x) => x.id !== e.id && x.kind === e.kind).slice(0, 10), [e]);
  const because = useMemo(() => !e ? [] : EXPERIENCES.filter((x) => x.id !== e.id && x.kind !== e.kind && x.tags.some((t) => e.tags.includes(t) || x.soundscape === e.soundscape)).slice(0, 10), [e]);

  if (!e) {
    return (
      <div className="px-6 pt-36 text-center">
        <div className="text-[22px] font-semibold">This world has drifted away.</div>
        <Link to="/explore" className="btn-secondary mt-6">Explore experiences</Link>
      </div>
    );
  }

  const tonight = () => { planTonight({ experienceId: e.id, intensity, soundscape: sound }); nav(`/tonight/${e.id}`); };
  const share = async () => {
    const url = window.location.href.split('?')[0];
    try {
      if (navigator.share) await navigator.share({ title: `${e.title} · EIGHT`, text: e.tagline, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch { /* user cancelled */ }
  };
  const lastSeen = state.nights.find((n) => n.experienceId === e.id);

  return (
    <div>
      <section className="relative h-[72svh] min-h-[540px] overflow-hidden lg:h-[86vh]">
        {e.keyArt ? (
          <HeroArt e={e} reserve="bottom-[214px] lg:bottom-[206px]" />
        ) : (
          <>
            <motion.div className="absolute inset-0" style={{ y, scale }}>
              <Img src={e.art} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/30" />
            <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black to-transparent" />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-black/80 via-black/25 to-transparent lg:block" />
          </>
        )}
        <button onClick={() => (window.history.length > 2 ? nav(-1) : nav('/'))} aria-label="Back" className="btn-icon absolute left-5 top-[calc(env(safe-area-inset-top)+72px)] h-10 w-10 lg:left-14 lg:top-[92px]">
          <ArrowLeft size={18} />
        </button>

        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-8 lg:px-14 lg:pb-14">
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne">{e.franchise ? `${e.franchise} · illustrative concept` : e.category}</div>
          {e.keyArt ? <h1 className="sr-only">{e.title}</h1> : <div className="max-w-[720px]"><TitleTreatment e={e} size="xl" /></div>}
          <p className={`${e.keyArt ? '' : 'mt-3'} max-w-lg text-[15px] leading-snug text-ivory/80 sm:text-[17px]`}>{e.tagline}</p>
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="tag">{e.duration} min</span>
            <span className="tag">{INTENSITY_LABEL[intensity]}</span>
            <span className="tag">{ATMOS[sound]}</span>
            {PLACES[e.id] && <span className="tag">{PLACES[e.id]}</span>}
            {e.tags.slice(0, 2).map((t) => <span key={t} className="tag">{t}</span>)}
          </div>
          <div className="mt-5 flex items-center gap-2 sm:gap-2.5">
            <button className="btn-primary flex-1 whitespace-nowrap px-4 sm:flex-none sm:px-8" onClick={tonight}><Play size={16} className="fill-black" />Experience tonight</button>
            <button className="btn-icon max-sm:h-11 max-sm:w-11" aria-label="Watch trailer" onClick={() => setTrailer(true)}><Play size={17} className="ml-0.5" /></button>
            <button className="btn-icon max-sm:h-11 max-sm:w-11" aria-label={isSaved(e.id) ? 'Remove from library' : 'Save to library'} onClick={() => toggleSave(e.id)}>
              {isSaved(e.id) ? <Bookmark size={18} className="fill-champagne text-champagne" /> : <Plus size={20} />}
            </button>
            <button className="btn-icon max-sm:h-11 max-sm:w-11" aria-label="Share" onClick={share}><Share size={18} /></button>
          </div>
        </motion.div>
      </section>

      <div className="grid grid-cols-1 gap-10 px-5 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-20 lg:px-14">
        <div className="max-w-2xl">
          <p className="text-[17px] leading-[1.6] text-ivory/85">{e.description}</p>
          {lastSeen && <p className="mt-4 text-[13px] text-ink">You last experienced this on {new Date(lastSeen.date + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}.</p>}
          {e.illustrative && (
            <p className="mt-5 text-[12px] leading-relaxed text-ink">
              {e.franchise} is referenced as an illustrative future licensing concept. This is not a licensed partnership, and all artwork is original.
            </p>
          )}

          <button onClick={() => setTrailer(true)} className="press group relative mt-8 block aspect-video w-full overflow-hidden rounded-[18px] bg-surface">
            <Img src={e.art} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-[2s] group-hover:scale-105" style={{ objectPosition: '70% 50%' }} />
            <div className="absolute inset-0 bg-black/35" />
            <div className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-ivory/90 text-black transition group-hover:scale-105"><Play size={22} className="ml-1 fill-black" /></span>
            </div>
            <div className="absolute bottom-4 left-4 text-left">
              <div className="text-[15px] font-semibold">Trailer</div>
              <div className="text-[12px] text-ivory/70">0:20 · sound on</div>
            </div>
          </button>
        </div>

        <aside className="h-fit lg:sticky lg:top-24">
          <div className="text-[17px] font-semibold">Shape tonight</div>
          <div className="mt-4 eyebrow">Intensity</div>
          <div className="mt-2"><Segmented value={intensity} options={['gentle', 'balanced', 'vivid'] as const} onChange={setIntensity} labels={INTENSITY_LABEL} /></div>
          <div className="mt-6 eyebrow">Atmosphere</div>
          <div className="mt-2 divide-y divide-white/[0.06] overflow-hidden rounded-[16px] bg-surface">
            {(Object.keys(SOUNDSCAPES) as SoundscapeId[]).map((s) => (
              <button key={s} onClick={() => setSound(s)} className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-white/[0.03]">
                <span><span className="block text-[14px]">{SOUNDSCAPES[s].name}</span><span className="block text-[12px] text-ink">{SOUNDSCAPES[s].blurb}</span></span>
                <span className={`grid h-5 w-5 place-items-center rounded-full border ${sound === s ? 'border-champagne bg-champagne' : 'border-white/20'}`}>{sound === s && <span className="h-2 w-2 rounded-full bg-black" />}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>

      {related.length > 0 && <Rail title={e.kind === 'original' ? 'More EIGHT Originals' : e.kind === 'destination' ? 'More destinations' : 'More like this'}>{related.map((m) => <ExperienceCard key={m.id} e={m} variant={e.kind === 'film' || e.kind === 'series' ? 'poster' : 'landscape'} label={PLACES[m.id]} />)}</Rail>}
      {because.length > 0 && <Rail title={`Because you’re drawn to ${e.tags[0].toLowerCase()}`}>{because.map((m) => <ExperienceCard key={m.id} e={m} variant="square" />)}</Rail>}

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
            initial={{ scale: 1.25, opacity: 0, x: '3%' }} animate={{ scale: 1.05, opacity: done ? 0.3 : 0.9, x: '-3%' }} transition={{ duration: 18, ease: 'linear', opacity: { duration: 2 } }} />
          <div className="absolute inset-x-0 top-0 h-[11vh] bg-black" />
          <div className="absolute inset-x-0 bottom-0 h-[11vh] bg-black" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
          <button onClick={onClose} aria-label="Close trailer" className="btn-icon absolute right-5 top-[calc(env(safe-area-inset-top)+36px)] z-10 h-10 w-10"><X size={18} /></button>
          <div className="absolute inset-0 flex items-center justify-center px-8 text-center">
            <AnimatePresence mode="wait">
              {!done ? (
                <motion.p key={line} initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 1.2 }}
                  className="font-display text-[26px] font-medium text-ivory sm:text-[36px]">{lines[line]}</motion.p>
              ) : (
                <motion.div key="end" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4 }} className="flex flex-col items-center">
                  <Wordmark size="md" />
                  <div className="mt-8"><TitleTreatment e={e} size="xl" align="center" /></div>
                  <button className="btn-primary mt-9" onClick={onTonight}><Play size={16} className="fill-black" />Experience tonight</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="absolute bottom-[calc(11vh+14px)] left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.2em] text-ink">Trailer · concept</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
