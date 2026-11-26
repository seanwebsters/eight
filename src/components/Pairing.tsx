import { AnimatePresence, motion } from 'framer-motion';
import { Check, Bluetooth } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ART } from '../data/art';
import { Img } from './Img';
import { Emblem } from './Logo';
import { useStore } from '../state/store';

type Step = 'intro' | 'searching' | 'found' | 'connecting' | 'fit' | 'done';
const SENSORS = ['Frontal EEG · left', 'Frontal EEG · right', 'Heart rate (PPG)', 'Motion & position'];

export function PairingFlow({ onDone, compact = false }: { onDone?: () => void; compact?: boolean }) {
  const { set } = useStore();
  const [step, setStep] = useState<Step>('intro');
  const [fit, setFit] = useState([0, 0, 0, 0]);

  useEffect(() => {
    let t: number | undefined;
    if (step === 'searching') t = window.setTimeout(() => setStep('found'), 2200);
    if (step === 'connecting') t = window.setTimeout(() => setStep('fit'), 1600);
    if (step === 'fit') {
      const targets = [96, 91, 98, 100];
      let i = 0;
      const iv = window.setInterval(() => {
        i++;
        setFit(targets.map((v, k) => Math.min(v, Math.round((v * i) / (14 + k * 3)))));
        if (i > 26) { window.clearInterval(iv); setStep('done'); set((s) => ({ ...s, paired: true })); }
      }, 70);
      return () => window.clearInterval(iv);
    }
    return () => window.clearTimeout(t);
  }, [step, set]);

  return (
    <div className={`relative flex flex-col items-center text-center ${compact ? '' : 'min-h-[440px]'}`}>
      <div className="relative mx-auto mb-6 grid aspect-square w-[240px] place-items-center sm:w-[280px]">
        {(step === 'searching' || step === 'intro') && [0, 1, 2].map((i) => (
          <motion.span key={i} className="absolute inset-0 rounded-full border border-lumen/40"
            initial={{ scale: 0.4, opacity: 0 }} animate={step === 'searching' ? { scale: 1.1, opacity: [0, 0.7, 0] } : { scale: 0.4, opacity: 0 }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: 'easeOut' }} />
        ))}
        <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(150,130,255,0.25),transparent_65%)]" />
        <div className="relative h-[70%] w-[70%] overflow-hidden rounded-full hairline">
          <Img src={ART.device_hero} alt="EIGHT One wearable" className="h-full w-full scale-[1.55] object-cover" />
        </div>
        {step === 'done' && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute bottom-4 right-6 grid h-12 w-12 place-items-center rounded-full bg-white text-night-950 shadow-xl">
            <Check size={22} strokeWidth={2.5} />
          </motion.div>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }} className="w-full max-w-sm">
          {step === 'intro' && (
            <>
              <h3 className="font-display text-3xl">Pair EIGHT One</h3>
              <p className="mt-2 text-sm text-white/60">Hold your headband close and press the emblem until it glows softly.</p>
              <button className="btn-primary mt-6 w-full" onClick={() => setStep('searching')}><Bluetooth size={17} />Start pairing</button>
            </>
          )}
          {step === 'searching' && (
            <>
              <h3 className="font-display text-3xl">Looking nearby…</h3>
              <p className="mt-2 text-sm text-white/60">Searching for EIGHT One (simulated)</p>
            </>
          )}
          {step === 'found' && (
            <>
              <button onClick={() => setStep('connecting')} className="flex w-full items-center gap-4 rounded-2xl bg-white/[0.06] p-4 text-left hairline transition hover:bg-white/10">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-night-700"><Emblem size={24} glow /></div>
                <div className="flex-1">
                  <div className="text-[15px] font-medium">EIGHT One</div>
                  <div className="text-xs text-white/50">Midnight · 8A21 · simulated device</div>
                </div>
                <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-night-950">Connect</span>
              </button>
            </>
          )}
          {step === 'connecting' && (
            <>
              <h3 className="font-display text-3xl">Connecting…</h3>
              <div className="mx-auto mt-5 h-[3px] w-48 overflow-hidden rounded-full bg-white/10">
                <motion.div className="h-full bg-white" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.5, ease: 'easeInOut' }} />
              </div>
            </>
          )}
          {step === 'fit' && (
            <>
              <h3 className="font-display text-3xl">Checking fit</h3>
              <p className="mt-1 text-sm text-white/55">Sensor contact quality (simulated)</p>
              <div className="mt-5 space-y-3 text-left">
                {SENSORS.map((s, i) => (
                  <div key={s}>
                    <div className="mb-1 flex justify-between text-xs text-white/60"><span>{s}</span><span>{fit[i]}%</span></div>
                    <div className="h-[3px] overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-lumen to-white transition-all" style={{ width: `${fit[i]}%` }} /></div>
                  </div>
                ))}
              </div>
            </>
          )}
          {step === 'done' && (
            <>
              <h3 className="font-display text-3xl">EIGHT One is ready</h3>
              <p className="mt-2 text-sm text-white/60">Great fit. Battery 86%. Sleep sensing ready. All readings are simulated for this prototype.</p>
              {onDone && <button className="btn-primary mt-6 w-full" onClick={onDone}>Continue</button>}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
