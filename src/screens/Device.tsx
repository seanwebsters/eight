import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BatteryMedium, Bluetooth, Check, ChevronRight, Cpu, Headphones, Loader2, Moon, Radio, ShieldCheck, Waves } from 'lucide-react';
import { ART } from '../data/art';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { Sheet } from '../components/Sheet';
import { PairingFlow } from '../components/Pairing';
import { Checkout, type CheckoutItem } from '../components/Checkout';
import { SimTag } from '../components/Cards';
import { Range } from '../components/Toggle';
import { ambient } from '../lib/audio';

const SENSORS: [string, string][] = [
  ['Brow EEG · left', 'Good contact'],
  ['Brow EEG · right', 'Good contact'],
  ['Heart rate', '62 bpm'],
  ['Motion', 'Still'],
  ['Skin temperature', '34.1°C'],
];

function Row({ icon, label, value, children, onClick }: { icon: ReactNode; label: string; value?: ReactNode; children?: ReactNode; onClick?: () => void }) {
  const C = onClick ? 'button' : 'div';
  return (
    <C onClick={onClick} className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-left ${onClick ? 'transition hover:bg-white/[0.03] active:bg-white/[0.05]' : ''}`}>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-white/[0.07] text-ivory/85">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px]">{label}</span>
        {children}
      </span>
      {value !== undefined && <span className="shrink-0 text-[14px] text-ink">{value}</span>}
      {onClick && <ChevronRight size={16} className="shrink-0 text-ink/60" />}
    </C>
  );
}

export default function Device() {
  const { state, set, toast } = useStore();
  const [pairing, setPairing] = useState(false);
  const [fit, setFit] = useState<'idle' | 'running' | 'done'>('idle');
  const [fw, setFw] = useState<'idle' | 'checking' | 'ok'>('idle');
  const [level, setLevel] = useState(55);
  const [cal, setCal] = useState<'idle' | 'left' | 'right' | 'done'>('idle');
  const p = state.paired;

  const runCal = () => {
    setCal('left'); ambient.tone(440, 700);
    window.setTimeout(() => { setCal('right'); ambient.tone(554, 700); }, 1000);
    window.setTimeout(() => setCal('done'), 2000);
  };

  return (
    <div className="pt-[calc(env(safe-area-inset-top)+64px)] lg:pt-[72px]">
      <section className="relative mx-auto max-w-5xl overflow-hidden px-5 text-center sm:px-8">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto aspect-[16/10] max-w-3xl">
          <Img src={ART.device_hero} alt="EIGHT One headband in matte black" className="h-full w-full object-cover [mask-image:radial-gradient(ellipse_at_center,black_50%,transparent_76%)]" />
        </motion.div>
        <h1 className="-mt-6 text-[34px] font-semibold tracking-[-0.03em] sm:text-[44px]">EIGHT One</h1>
        <div className="mt-1.5 flex items-center justify-center gap-2 text-[14px] text-ink">
          <span className={`h-2 w-2 rounded-full ${p ? 'bg-[#30d158]' : 'bg-ink/50'}`} />
          {p ? 'Connected · 86%' : 'Not connected'} <SimTag />
        </div>
        <div className="mt-6 flex justify-center gap-2.5">
          {p ? (
            <button className="btn-secondary" onClick={() => { set((s) => ({ ...s, paired: false })); toast('EIGHT One disconnected'); }}>Disconnect</button>
          ) : (
            <button className="btn-primary" onClick={() => setPairing(true)}><Bluetooth size={16} />Connect EIGHT One</button>
          )}
          <Link to="/device/shop" className="btn-secondary">About EIGHT One</Link>
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-5xl gap-5 px-5 sm:px-8 lg:grid-cols-2">
        <div>
          <div className="mb-2 px-1 eyebrow">Status</div>
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[18px] bg-surface">
            <Row icon={<Radio size={16} />} label="Connection" value={p ? 'Strong' : '—'} />
            <Row icon={<BatteryMedium size={16} />} label="Battery" value={p ? '86% · 2 nights' : '—'}>
              {p && <span className="mt-2 block h-1 w-full max-w-[200px] overflow-hidden rounded-full bg-white/10"><motion.span className="block h-full rounded-full bg-champagne" initial={{ width: 0 }} animate={{ width: '86%' }} transition={{ duration: 1.1 }} /></span>}
            </Row>
            <Row icon={<Moon size={16} />} label="Sleep sensing" value={p ? 'Ready' : 'Unavailable'} />
            <Row icon={<Cpu size={16} />} label="Firmware" value={p ? (fw === 'checking' ? <Loader2 size={15} className="animate-spin" /> : fw === 'ok' ? '1.0.3 · Up to date' : '1.0.3') : '—'} onClick={p ? () => { setFw('checking'); window.setTimeout(() => setFw('ok'), 1200); } : undefined} />
          </div>

          <div className="mb-2 mt-6 px-1 eyebrow">Sensors</div>
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[18px] bg-surface">
            {SENSORS.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between px-4 py-3 text-[14px]">
                <span className="flex items-center gap-2.5"><span className={`h-1.5 w-1.5 rounded-full ${p ? 'bg-[#30d158]' : 'bg-ink/40'}`} />{k}</span>
                <span className="text-ink">{p ? v : 'Offline'}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 px-1 eyebrow">Tune</div>
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[18px] bg-surface">
            <div className="px-4 py-4">
              <div className="flex items-center gap-3.5">
                <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-white/[0.07]"><ShieldCheck size={16} /></span>
                <span className="flex-1 text-[15px]">Fit check</span>
                <AnimatePresence mode="wait">
                  {fit === 'idle' && <motion.button key="i" disabled={!p} onClick={() => { setFit('running'); window.setTimeout(() => setFit('done'), 2000); }} className="rounded-full bg-white/[0.1] px-3.5 py-1.5 text-[13px] font-medium disabled:opacity-40">Run</motion.button>}
                  {fit === 'running' && <motion.span key="r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-[13px] text-ink"><Loader2 size={15} className="animate-spin" />Measuring</motion.span>}
                  {fit === 'done' && <motion.button key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setFit('idle')} className="flex items-center gap-1.5 text-[13px] text-champagne"><Check size={15} />Great fit · 96%</motion.button>}
                </AnimatePresence>
              </div>
              <p className="mt-2 pl-[46px] text-[12px] text-ink">Sit the band just above your brow, emblem centred.</p>
            </div>
            <div className="px-4 py-4">
              <div className="flex items-center gap-3.5">
                <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-white/[0.07]"><Headphones size={16} /></span>
                <span className="flex-1 text-[15px]">Audio calibration</span>
                <button onClick={runCal} className="rounded-full bg-white/[0.1] px-3.5 py-1.5 text-[13px] font-medium">
                  {cal === 'idle' ? 'Play tones' : cal === 'left' ? 'Left…' : cal === 'right' ? 'Right…' : 'Play again'}
                </button>
              </div>
              <div className="mt-4 flex items-center gap-3 pl-[46px]"><Waves size={14} className="text-ink" /><Range label="Comfort volume" value={level} onChange={(v) => { setLevel(v); ambient.volume = v / 100; }} /></div>
              <p className="mt-2 pl-[46px] text-[12px] text-ink">Plays real tones through this device’s speakers.</p>
            </div>
          </div>
          <Link to="/device/shop" className="press mt-6 flex items-center gap-4 overflow-hidden rounded-[18px] bg-surface">
            <Img src={ART.device_case} alt="" className="h-24 w-36 object-cover" />
            <div className="flex-1"><div className="text-[15px] font-medium">Designed to disappear</div><div className="text-[13px] text-ink">Materials, dock and specifications</div></div>
            <ChevronRight size={16} className="mr-4 text-ink/60" />
          </Link>
        </div>
      </div>

      <p className="mx-auto mt-8 max-w-5xl px-5 text-[12px] text-ink sm:px-8">EIGHT One is a concept. No hardware is connected; every reading on this page is simulated.</p>

      <Sheet open={pairing} onClose={() => setPairing(false)} title="">
        <PairingFlow onDone={() => setPairing(false)} />
      </Sheet>
    </div>
  );
}

const GALLERY = [ART.device_hero, ART.device_pillow, ART.device_case];
const FEATURES = [
  ['Matte-black knit', 'Breathable, washable and cut to vanish against the pillow.'],
  ['Four-channel EEG (concept)', 'Dry-contact sensors along the brow, designed to sense sleep stages.'],
  ['Bone-conduction audio', 'Sound only you can hear, with nothing in your ears.'],
  ['A quiet emblem', 'A soft moonlit figure eight that dims to nothing as you drift off.'],
  ['Two nights per charge', 'Rest it on its sculpted dock in the morning.'],
  ['Private by design', 'Sleep data stays on your device unless you choose otherwise.'],
];

export function DeviceShop() {
  const [img, setImg] = useState(0);
  const [region, setRegion] = useState<'GBP' | 'USD'>('GBP');
  const [checkout, setCheckout] = useState<CheckoutItem | null>(null);
  const { set, state } = useStore();
  const nav = useNavigate();
  const price = region === 'GBP' ? '£299' : '$349';

  return (
    <div className="pt-[calc(env(safe-area-inset-top)+64px)] lg:pt-[88px]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <button onClick={() => nav('/device')} className="flex items-center gap-1 text-[14px] text-ink hover:text-ivory"><ArrowLeft size={16} />EIGHT One</button>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-night-900">
              <AnimatePresence mode="wait">
                <motion.img key={img} src={GALLERY[img]} alt="EIGHT One" className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} />
              </AnimatePresence>
            </div>
            <div className="mt-3 flex gap-2">
              {GALLERY.map((g, i) => (
                <button key={g} onClick={() => setImg(i)} aria-label={`View image ${i + 1}`} className={`aspect-[16/10] w-24 overflow-hidden rounded-[10px] transition ${img === i ? 'ring-2 ring-ivory' : 'opacity-50 hover:opacity-80'}`}>
                  <Img src={g} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="eyebrow text-champagne">Concept hardware</div>
            <h1 className="mt-2 text-[40px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[56px]">Designed to disappear.</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-ivory/75">A soft, sensor-lined headband in matte-black knit, with a soft moonlit emblem and nothing to remember once you’re asleep.</p>
            <div className="mt-7 flex items-center gap-3">
              <div className="text-[34px] font-semibold tracking-[-0.03em]">{price}</div>
              <div className="flex rounded-full bg-white/[0.07] p-0.5 text-[12px]">
                {(['GBP', 'USD'] as const).map((r) => <button key={r} onClick={() => setRegion(r)} className={`rounded-full px-3 py-1 ${region === r ? 'bg-ivory text-black' : 'text-ink'}`}>{r === 'GBP' ? 'UK' : 'US'}</button>)}
              </div>
            </div>
            <p className="mt-1 text-[12px] text-ink">Illustrative pricing · includes charging dock</p>
            <button className="btn-primary mt-6 w-full sm:w-auto sm:px-8" disabled={state.ownsDevice} onClick={() => setCheckout({ name: 'EIGHT One', price, detail: 'Matte Black · includes dock' })}>
              {state.ownsDevice ? <><Check size={16} />Reserved</> : 'Reserve EIGHT One'}
            </button>
          </div>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-[22px] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([t, b]) => (
            <div key={t} className="bg-black p-6"><div className="text-[16px] font-semibold">{t}</div><p className="mt-1.5 text-[14px] leading-relaxed text-ink">{b}</p></div>
          ))}
        </div>

        <div className="mt-12">
          <div className="text-[19px] font-semibold">Illustrative specifications</div>
          <dl className="mt-4 grid gap-x-10 text-[14px] sm:grid-cols-2">
            {[['Weight', '38 g'], ['Sensors', '4-ch EEG, PPG, IMU, temperature'], ['Audio', 'Dual bone-conduction transducers'], ['Battery', 'Up to 2 nights'], ['Charging', 'Magnetic dock, USB-C'], ['Connectivity', 'Bluetooth LE 5.3'], ['Materials', 'Recycled knit, medical-grade silicone'], ['Sizes', 'S/M, M/L']].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-white/[0.07] py-3"><dt className="text-ink">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-[12px] text-ink">EIGHT One is a speculative product concept. Specifications are illustrative.</p>
        </div>
      </div>
      <Checkout item={checkout} onClose={() => setCheckout(null)} onSuccess={() => set((s) => ({ ...s, ownsDevice: true }))} />
    </div>
  );
}
