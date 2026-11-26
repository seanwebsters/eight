import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Square, Sun, Volume1, Volume2, ChevronsRight } from 'lucide-react';
import { useStore } from '../state/store';
import { Emblem } from '../components/Logo';
import { Range } from '../components/Toggle';
import { SOUNDSCAPES } from '../data/catalog';
import { useAmbient } from '../lib/useAmbient';
import { clock } from '../lib/time';

const STAGES = [
  { title: 'Preparing your experience', body: 'Lie back and let your shoulders soften.', ms: 6000 },
  { title: 'Settling into sleep', body: 'Breathe with the light. In… and out.', ms: 12000 },
  { title: 'Sleep onset detected', body: 'Simulated: signals suggest you’ve drifted off.', ms: 8000 },
  { title: 'Experimental dream cues scheduled', body: 'Simulated: gentle cues would align with REM periods.', ms: 8000 },
  { title: 'Rest mode', body: 'EIGHT is quiet now. See you in the morning.', ms: 0 },
];

export default function Bedtime() {
  const { state, getExperience, completeNight } = useStore();
  const nav = useNavigate();
  const audio = useAmbient();
  const e = state.tonight ? getExperience(state.tonight.experienceId) : undefined;
  const [stage, setStage] = useState(0);
  const [controls, setControls] = useState(true);
  const [now, setNow] = useState(new Date());
  const hideTimer = useRef<number>();

  const advance = useCallback(() => setStage((s) => Math.min(STAGES.length - 1, s + 1)), []);

  useEffect(() => {
    const ms = STAGES[stage].ms;
    if (!ms) return;
    const t = window.setTimeout(advance, ms);
    return () => window.clearTimeout(t);
  }, [stage, advance]);

  useEffect(() => {
    const on = () => advance();
    window.addEventListener('eight:advance', on);
    const c = window.setInterval(() => setNow(new Date()), 15000);
    return () => { window.removeEventListener('eight:advance', on); window.clearInterval(c); };
  }, [advance]);

  const poke = useCallback(() => {
    setControls(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setControls(false), 6000);
  }, []);
  useEffect(() => { poke(); return () => window.clearTimeout(hideTimer.current); }, [poke]);

  // Rest mode: lower the volume gently, as if fading through the night.
  useEffect(() => {
    if (stage === 4 && audio.playing) audio.setVolume(Math.min(audio.volume, 0.35));
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!e) return <Navigate to="/" replace />;

  const wake = () => {
    audio.stop();
    completeNight();
    nav('/morning');
  };

  const breathing = stage <= 1;
  const amp = [18, 14, 8, 6, 3][stage];

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-black text-white" onPointerMove={poke} onClick={poke}>
      {/* artwork fading into darkness */}
      <motion.img src={e.art} alt="" className="absolute inset-0 h-full w-full object-cover"
        initial={{ opacity: 0.85, scale: 1.05, filter: 'blur(0px)' }}
        animate={{ opacity: stage === 0 ? 0.5 : stage === 1 ? 0.18 : 0.04, scale: 1.18, filter: `blur(${stage * 4}px)` }}
        transition={{ duration: stage === 0 ? 6 : 10, ease: 'easeInOut' }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.85)_70%)]" />

      {/* top status */}
      <motion.div animate={{ opacity: stage === 4 ? 0.35 : 0.7 }} className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-[calc(env(safe-area-inset-top)+36px)] text-[12px] text-white/70">
        <span className="tabular-nums">{clock(now)}</span>
        <span className="truncate px-4 text-center">{e.title}</span>
        <span className="flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${state.paired ? 'bg-emerald-300' : 'bg-white/30'}`} />{state.paired ? 'EIGHT One' : 'Audio only'}</span>
      </motion.div>

      {/* centre */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
        <motion.div
          animate={breathing ? { scale: [1, 1.22, 1.22, 1], opacity: [0.75, 1, 1, 0.75] } : { scale: 1, opacity: stage === 4 ? 0.35 : 0.6 }}
          transition={breathing ? { duration: 10, times: [0, 0.4, 0.5, 1], repeat: Infinity, ease: 'easeInOut' } : { duration: 3 }}
          className="relative"
        >
          <div className="absolute inset-0 -m-10 rounded-full bg-[radial-gradient(circle,rgba(185,168,255,0.28),transparent_70%)] blur-xl" />
          <Emblem size={120} glow stroke={1.8} />
        </motion.div>

        {breathing && stage === 1 && <BreathCue />}

        <div className="mt-14 h-20">
          <AnimatePresence mode="wait">
            <motion.div key={stage} initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }} animate={{ opacity: stage === 4 ? 0.6 : 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(6px)' }} transition={{ duration: 1.4 }}>
              <div className="font-display text-[30px] leading-tight sm:text-4xl">{STAGES[stage].title}</div>
              <div className="mt-2 text-[13px] text-white/50">{STAGES[stage].body}</div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex gap-1.5" aria-label={`Stage ${stage + 1} of ${STAGES.length}`}>
          {STAGES.map((_, i) => <span key={i} className={`h-1 rounded-full transition-all duration-700 ${i === stage ? 'w-6 bg-white/80' : i < stage ? 'w-1.5 bg-white/50' : 'w-1.5 bg-white/15'}`} />)}
        </div>
      </div>

      {/* breathing waveform */}
      <motion.div animate={{ opacity: stage === 4 ? 0.25 : 0.6 }} className="absolute inset-x-0 bottom-[22%] h-16">
        <Wave amp={amp} />
      </motion.div>

      {/* controls */}
      <motion.div animate={{ opacity: controls ? 1 : 0.0, y: controls ? 0 : 10 }} transition={{ duration: 0.6 }} className="absolute inset-x-0 bottom-0 px-5 pb-[calc(env(safe-area-inset-bottom)+20px)]" style={{ pointerEvents: controls ? 'auto' : 'none' }}>
        <div className="mx-auto max-w-md rounded-3xl border border-white/[0.07] bg-white/[0.04] p-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            {audio.playing ? (
              <button onClick={() => audio.stop()} aria-label="Stop ambient audio" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/15"><Square size={15} className="fill-white" /></button>
            ) : (
              <button onClick={() => audio.play(state.tonight!.soundscape)} aria-label="Play ambient audio" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/15"><Play size={16} className="ml-0.5 fill-white" /></button>
            )}
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex justify-between text-[11px] text-white/50"><span>{SOUNDSCAPES[state.tonight!.soundscape].name}</span><span>{audio.playing ? 'Playing' : 'Off'}</span></div>
              <div className="flex items-center gap-2"><Volume1 size={14} className="text-white/40" /><Range label="Volume" min={0} max={1} step={0.01} value={audio.volume} onChange={(v) => audio.setVolume(v)} /><Volume2 size={14} className="text-white/40" /></div>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            {stage < 4 && <button onClick={advance} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-white/[0.06] text-[13px] text-white/70 hover:bg-white/10"><ChevronsRight size={15} />Skip ahead</button>}
            <button onClick={wake} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-white/90 text-[13px] font-medium text-night-950"><Sun size={15} />{stage === 4 ? 'Good morning' : 'End night'}</button>
          </div>
        </div>
      </motion.div>

      {/* Always-available stop, even when controls are hidden */}
      {audio.playing && !controls && (
        <button onClick={(ev) => { ev.stopPropagation(); audio.stop(); }} aria-label="Stop ambient audio" className="absolute bottom-[calc(env(safe-area-inset-bottom)+20px)] right-5 grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-white/50">
          <Square size={13} className="fill-current" />
        </button>
      )}
    </div>
  );
}

function BreathCue() {
  const [inhale, setInhale] = useState(true);
  useEffect(() => {
    let alive = true;
    const loop = (i: boolean) => {
      if (!alive) return;
      setInhale(i);
      window.setTimeout(() => loop(!i), i ? 4000 : 6000);
    };
    loop(true);
    return () => { alive = false; };
  }, []);
  return <div className="absolute mt-[260px] text-[11px] uppercase tracking-[0.3em] text-white/40">{inhale ? 'Breathe in' : 'Breathe out'}</div>;
}

function Wave({ amp }: { amp: number }) {
  // A periodic path twice the viewport width, scrolled with a transform: smooth, cheap, no path morphing.
  const path = (phase: number) => {
    let d = 'M0 32';
    for (let x = 0; x <= 800; x += 6) d += ` L${x} ${(32 + Math.sin((x / 400) * Math.PI * 4 + phase) * 14).toFixed(2)}`;
    return d;
  };
  return (
    <div className="h-full w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_25%,black_75%,transparent)]">
      <motion.div className="h-full" animate={{ scaleY: amp / 14 }} transition={{ duration: 3 }}>
        <svg viewBox="0 0 400 64" preserveAspectRatio="none" className="h-full w-[200%] animate-[wave_10s_linear_infinite]">
          <path d={path(0)} fill="none" stroke="#d9d0ff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" transform="scale(0.5 1)" />
        </svg>
      </motion.div>
      <motion.div className="-mt-16 h-full opacity-40" animate={{ scaleY: amp / 18 }} transition={{ duration: 3 }}>
        <svg viewBox="0 0 400 64" preserveAspectRatio="none" className="h-full w-[200%] animate-[wave_16s_linear_infinite]">
          <path d={path(1.3)} fill="none" stroke="#b9a8ff" strokeWidth="1" vectorEffect="non-scaling-stroke" transform="scale(0.5 1)" />
        </svg>
      </motion.div>
    </div>
  );
}
