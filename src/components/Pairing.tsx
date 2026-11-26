import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ART } from '../data/art';
import { Img } from './Img';
import { useStore } from '../state/store';

type Step = 'searching' | 'found' | 'connecting' | 'fit' | 'done';
const SENSORS = ['Brow sensors', 'Heart rate', 'Motion', 'Audio'];

/** AirPods-style pairing card. Every reading is simulated. */
export function PairingFlow({ onDone, compact = false }: { onDone?: () => void; compact?: boolean }) {
  const { set } = useStore();
  const [step, setStep] = useState<Step>('searching');
  const [fit, setFit] = useState(0);

  useEffect(() => {
    let t: number | undefined;
    if (step === 'searching') t = window.setTimeout(() => setStep('found'), 1300);
    if (step === 'connecting') t = window.setTimeout(() => setStep('fit'), 1700);
    if (step === 'fit') {
      let i = 0;
      const iv = window.setInterval(() => {
        i++;
        setFit(i);
        if (i >= SENSORS.length) { window.clearInterval(iv); window.setTimeout(() => { setStep('done'); set((s) => ({ ...s, paired: true })); }, 500); }
      }, 420);
      return () => window.clearInterval(iv);
    }
    return () => window.clearTimeout(t);
  }, [step, set]);

  const ring = step === 'connecting';
  return (
    <div className={`flex flex-col items-center text-center ${compact ? '' : 'pb-2'}`}>
      <div className="relative mx-auto mb-5 aspect-[16/10] w-full max-w-[340px]">
        <motion.div animate={{ scale: step === 'searching' ? 0.94 : 1, opacity: step === 'searching' ? 0.6 : 1 }} transition={{ type: 'spring', damping: 20, stiffness: 120 }} className="absolute inset-0">
          <Img src={ART.device_hero} alt="EIGHT One headband" className="h-full w-full object-cover [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_72%)]" />
        </motion.div>
        {ring && (
          <svg className="absolute inset-0 m-auto h-[92%] w-[92%] -rotate-90" viewBox="0 0 100 100" aria-hidden>
            <motion.circle cx="50" cy="50" r="46" fill="none" stroke="#E8D8C3" strokeWidth="0.8" strokeLinecap="round" strokeDasharray="289" initial={{ strokeDashoffset: 289 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: 1.6, ease: 'easeInOut' }} />
          </svg>
        )}
        <AnimatePresence>
          {step === 'done' && (
            <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 14, stiffness: 260 }} className="absolute bottom-[8%] right-[18%] grid h-11 w-11 place-items-center rounded-full bg-champagne text-black shadow-xl">
              <Check size={22} strokeWidth={2.6} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.28 }} className="w-full max-w-sm">
          {step === 'searching' && (
            <>
              <div className="text-[22px] font-semibold tracking-[-0.02em]">Looking for EIGHT One</div>
              <p className="mt-1 text-[14px] text-ink">Hold your headband near this device.</p>
            </>
          )}
          {step === 'found' && (
            <>
              <div className="text-[22px] font-semibold tracking-[-0.02em]">EIGHT One</div>
              <p className="mt-1 text-[14px] text-ink">Matte Black · nearby · simulated</p>
              <button className="btn-primary mt-6 w-full" onClick={() => setStep('connecting')}>Connect</button>
            </>
          )}
          {step === 'connecting' && (
            <>
              <div className="text-[22px] font-semibold tracking-[-0.02em]">Connecting…</div>
              <p className="mt-1 text-[14px] text-ink">Keep EIGHT One close.</p>
            </>
          )}
          {step === 'fit' && (
            <>
              <div className="text-[22px] font-semibold tracking-[-0.02em]">Checking fit</div>
              <div className="mx-auto mt-4 grid max-w-[280px] grid-cols-2 gap-2 text-left">
                {SENSORS.map((s, i) => (
                  <div key={s} className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-3 py-2.5 text-[13px]">
                    <span className={`grid h-4 w-4 place-items-center rounded-full transition ${i < fit ? 'bg-champagne text-black' : 'border border-white/25'}`}>{i < fit && <Check size={10} strokeWidth={3} />}</span>
                    {s}
                  </div>
                ))}
              </div>
            </>
          )}
          {step === 'done' && (
            <>
              <div className="text-[22px] font-semibold tracking-[-0.02em]">Connected</div>
              <p className="mt-1 text-[14px] text-ink">Great fit · 86% battery · sleep sensing ready</p>
              <p className="mt-1 text-[11px] text-ink/70">All readings are simulated.</p>
              {onDone && <button className="btn-primary mt-6 w-full" onClick={onDone}>Done</button>}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
