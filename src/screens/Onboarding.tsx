import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ART } from '../data/art';
import { Img } from '../components/Img';
import { Emblem, Wordmark } from '../components/Logo';
import { PairingFlow } from '../components/Pairing';
import { useStore } from '../state/store';

const INTERESTS = [
  { id: 'Movies', art: ART.pandora },
  { id: 'Series', art: ART.middleearth },
  { id: 'Live sport', art: ART.football },
  { id: 'Learning', art: ART.japan },
  { id: 'Gaming', art: ART.neotokyo },
  { id: 'Travel', art: ART.amalfi },
  { id: 'Personalised dreams', art: ART.create_garden },
];

const BG = [ART.moonclouds, ART.sleeper, ART.aurora, ART.device_pillow, ART.cityclouds];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string[]>(['Movies', 'Travel', 'Personalised dreams']);
  const nav = useNavigate();
  const { set, state } = useStore();
  const finish = () => { set((s) => ({ ...s, onboarded: true })); nav('/'); };
  const next = () => (i < 4 ? setI(i + 1) : finish());

  return (
    <div className="fixed inset-0 overflow-hidden bg-night-950">
      <AnimatePresence>
        <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}>
          <Img src={BG[i]} alt="" className={`h-full w-full object-cover kenburns ${i === 3 ? 'opacity-30' : i === 2 ? 'opacity-25' : 'opacity-70'}`} />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-night-950/50 via-night-950/30 to-night-950" />
      <div className="absolute inset-0 grain" />

      {/* chrome */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 pt-safe">
        <div className="mt-9 flex gap-1.5">
          {[0, 1, 2, 3, 4].map((k) => (
            <button key={k} aria-label={`Step ${k + 1}`} onClick={() => setI(k)} className={`h-[3px] rounded-full transition-all duration-500 ${k === i ? 'w-7 bg-white' : k < i ? 'w-3 bg-white/60' : 'w-3 bg-white/20'}`} />
          ))}
        </div>
        {i < 4 && <button onClick={finish} className="mt-9 text-[13px] font-medium text-white/60 hover:text-white">Skip</button>}
      </div>

      <div className="relative z-10 mx-auto flex h-full max-w-xl flex-col px-7 pb-safe">
        <AnimatePresence mode="wait">
          <motion.div key={i} className="flex flex-1 flex-col" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            {i === 0 && (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <Emblem size={110} glow draw />
                <motion.div initial={{ opacity: 0, letterSpacing: '0.8em' }} animate={{ opacity: 1, letterSpacing: '0em' }} transition={{ delay: 0.9, duration: 1.8 }} className="mt-10">
                  <Wordmark size="xl" />
                </motion.div>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} className="mt-7 font-brand text-[18px] font-light tracking-[0.08em] text-white/75 sm:text-[22px]">A whole other eight hours.</motion.p>
              </div>
            )}
            {i === 1 && (
              <div className="flex flex-1 flex-col justify-end pb-10">
                <div className="eyebrow mb-4">Every night, ~8 hours</div>
                <h1 className="font-display text-[34px] leading-[1.02] text-balance sm:text-5xl">What if closing your eyes opened another world?</h1>
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/65">We spend a third of our lives asleep. EIGHT imagines a future where that time could become the most extraordinary part of your day.</p>
              </div>
            )}
            {i === 2 && (
              <div className="flex flex-1 flex-col pt-24 pb-6">
                <h1 className="font-display text-[32px] leading-[1.03] text-balance sm:text-5xl">Choose what you’d love to experience.</h1>
                <p className="mt-3 text-[14px] text-white/55">Pick as many as you like. We’ll shape tonight around them.</p>
                <div className="mt-7 grid grid-cols-2 gap-2.5 overflow-y-auto no-scrollbar">
                  {INTERESTS.map((it, k) => {
                    const on = picked.includes(it.id);
                    return (
                      <motion.button key={it.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + k * 0.06 }}
                        onClick={() => setPicked((p) => (on ? p.filter((x) => x !== it.id) : [...p, it.id]))}
                        className={`relative h-[88px] overflow-hidden rounded-2xl text-left transition ${k === 6 ? 'col-span-2' : ''} ${on ? 'ring-2 ring-white' : 'ring-1 ring-white/10'}`}>
                        <Img src={it.art} alt="" className={`absolute inset-0 h-full w-full object-cover transition ${on ? 'opacity-90' : 'opacity-45'}`} />
                        <div className="absolute inset-0 bg-gradient-to-t from-night-950/90 to-transparent" />
                        <span className="absolute bottom-3 left-3.5 text-[14px] font-medium">{it.id}</span>
                        <span className={`absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full transition ${on ? 'bg-white text-night-950' : 'border border-white/40'}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
            {i === 3 && (
              <div className="flex flex-1 flex-col justify-center pt-20">
                <div className="eyebrow mb-3 text-center">Meet EIGHT One</div>
                <p className="mx-auto mb-6 max-w-sm text-center text-[14px] text-white/60">A soft EEG sleep headband with an illuminated emblem, designed to be forgotten the moment you put it on.</p>
                <PairingFlow onDone={next} compact />
              </div>
            )}
            {i === 4 && (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
                  <Emblem size={64} glow />
                </motion.div>
                <h1 className="mt-8 font-display text-[40px] leading-none sm:text-6xl">Welcome to EIGHT.</h1>
                <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/60">Tonight could be anywhere. This is a concept prototype: every sleep, device and dream feature you’ll see is simulated.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="pb-8 pt-2">
          {i === 3 ? (
            !state.paired && <button onClick={next} className="btn-ghost mx-auto flex">Pair later</button>
          ) : (
            <button onClick={next} className="btn-primary w-full">
              {i === 0 ? 'Begin' : i === 4 ? 'Enter EIGHT' : 'Continue'}<ArrowRight size={17} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
