import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BatteryMedium, Bluetooth, Check, Cpu, Ear, Headphones, Loader2, Moon, Radio, ShieldCheck, Waves } from 'lucide-react';
import { ART } from '../data/art';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { Sheet } from '../components/Sheet';
import { PairingFlow } from '../components/Pairing';
import { Checkout, type CheckoutItem } from '../components/Checkout';
import { SimTag } from '../components/Cards';
import { Range } from '../components/Toggle';
import { ambient } from '../lib/audio';

const SENSORS = [
  ['Frontal EEG · left', 'Good contact'],
  ['Frontal EEG · right', 'Good contact'],
  ['Heart rate (PPG)', '62 bpm'],
  ['Motion', 'Still'],
  ['Skin temperature', '34.1°C'],
];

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
    <div>
      <section className="relative overflow-hidden pt-[60px] lg:pt-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(120,100,255,0.22),transparent_60%)]" />
        <div className="relative mx-auto max-w-5xl px-5 sm:px-8">
          <div className="pt-6 text-center">
            <div className="eyebrow">Your wearable</div>
            <h1 className="mt-2 font-display text-[40px] leading-none sm:text-6xl">EIGHT One</h1>
            <div className="mt-3 flex items-center justify-center gap-2 text-[14px] text-white/65">
              <span className={`h-2 w-2 rounded-full ${p ? 'bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.9)]' : 'bg-white/30'}`} />
              {p ? 'Connected' : 'Not connected'} <SimTag />
            </div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto mt-4 aspect-[16/10] max-w-3xl">
            <Img src={ART.device_hero} alt="EIGHT One headband render" className="h-full w-full object-cover [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_75%)]" />
          </motion.div>
          <div className="flex justify-center gap-2.5 pb-4">
            {p ? (
              <button className="btn-secondary" onClick={() => { set((s) => ({ ...s, paired: false })); toast('EIGHT One disconnected'); }}><Bluetooth size={16} />Disconnect</button>
            ) : (
              <button className="btn-primary" onClick={() => setPairing(true)}><Bluetooth size={16} />Pair EIGHT One</button>
            )}
            <Link to="/device/shop" className="btn-secondary">About EIGHT One</Link>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-6 grid max-w-5xl gap-3 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        <Tile icon={Radio} title="Connectivity">
          <div className="text-2xl font-medium">{p ? 'Strong' : '—'}</div>
          <div className="text-xs text-white/45">{p ? 'Bluetooth LE · 2.4 GHz · −48 dBm' : 'Pair to connect'}</div>
        </Tile>
        <Tile icon={BatteryMedium} title="Battery">
          <div className="flex items-baseline gap-2"><div className="text-2xl font-medium">{p ? '86%' : '—'}</div><div className="text-xs text-white/45">{p && '≈ 2 nights'}</div></div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-300/80 to-white" initial={{ width: 0 }} animate={{ width: p ? '86%' : '0%' }} transition={{ duration: 1.2 }} /></div>
        </Tile>
        <Tile icon={Moon} title="Sleep sensing readiness">
          <div className="text-2xl font-medium">{p ? 'Ready' : 'Unavailable'}</div>
          <div className="text-xs text-white/45">{p ? 'Signal quality, fit and battery all good' : 'Requires EIGHT One'}</div>
        </Tile>

        <Tile icon={Waves} title="Sensor status" className="sm:col-span-2 lg:col-span-1 lg:row-span-2">
          <ul className="space-y-3">
            {SENSORS.map(([k, v]) => (
              <li key={k} className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${p ? 'bg-emerald-300' : 'bg-white/25'}`} />{k}</span>
                <span className="text-white/50">{p ? v : 'Offline'}</span>
              </li>
            ))}
          </ul>
        </Tile>

        <Tile icon={ShieldCheck} title="Fit check">
          <AnimatePresence mode="wait">
            {fit === 'idle' && <motion.div key="i" exit={{ opacity: 0 }}><p className="text-[13px] text-white/55">Make sure the band sits just above your brow.</p><button disabled={!p} onClick={() => { setFit('running'); window.setTimeout(() => setFit('done'), 2200); }} className="btn-secondary mt-3 h-10 w-full text-[13px]">Run fit check</button></motion.div>}
            {fit === 'running' && <motion.div key="r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3 py-3 text-[13px] text-white/70"><Loader2 size={18} className="animate-spin" />Measuring contact…</motion.div>}
            {fit === 'done' && <motion.div key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><div className="flex items-center gap-2 text-2xl font-medium"><Check size={20} className="text-emerald-300" />Great fit</div><div className="text-xs text-white/45">Contact quality 96% (simulated)</div><button onClick={() => setFit('idle')} className="mt-2 text-xs text-white/50 underline">Run again</button></motion.div>}
          </AnimatePresence>
        </Tile>

        <Tile icon={Headphones} title="Audio calibration">
          <div className="mb-2 flex items-center gap-3"><Ear size={14} className="text-white/40" /><Range label="Comfort volume" value={level} onChange={(v) => { setLevel(v); ambient.volume = v / 100; }} /></div>
          <button onClick={runCal} className="btn-secondary h-10 w-full text-[13px]">
            {cal === 'idle' ? 'Play test tones' : cal === 'left' ? 'Left…' : cal === 'right' ? 'Right…' : <><Check size={14} />Calibrated · play again</>}
          </button>
          <p className="mt-2 text-[11px] text-white/40">Plays real tones through this device’s speakers.</p>
        </Tile>

        <Tile icon={Cpu} title="Firmware">
          <div className="text-2xl font-medium">{p ? '1.0.3' : '—'}</div>
          <button disabled={!p} onClick={() => { setFw('checking'); window.setTimeout(() => setFw('ok'), 1300); }} className="mt-1 text-xs text-white/55 underline disabled:no-underline disabled:opacity-40">
            {fw === 'idle' ? 'Check for updates' : fw === 'checking' ? 'Checking…' : 'Up to date'}
          </button>
        </Tile>
      </div>

      <p className="mx-auto mt-6 max-w-5xl px-5 text-xs text-white/40 sm:px-8">All device readings on this page are simulated. EIGHT One is a concept; no hardware is connected.</p>

      <Sheet open={pairing} onClose={() => setPairing(false)} title="EIGHT One">
        <PairingFlow onDone={() => setPairing(false)} />
      </Sheet>
    </div>
  );
}

function Tile({ icon: Icon, title, children, className = '' }: { icon: typeof Cpu; title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`card p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[13px] text-white/60"><Icon size={15} />{title}</div>
        <SimTag />
      </div>
      {children}
    </div>
  );
}

const GALLERY = [ART.device_hero, ART.device_pillow, ART.device_detail, ART.device_case];
const FEATURES = [
  ['Soft knit band', 'Breathable, washable, and cut to disappear on the pillow.'],
  ['Four-channel EEG (concept)', 'Dry-contact sensors along the brow, designed to sense sleep stages.'],
  ['Bone-conduction audio', 'Sound only you can hear, without anything in your ears.'],
  ['The emblem', 'An illuminated figure eight that dims to nothing as you drift off.'],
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
    <div className="pt-[60px] lg:pt-0">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <button onClick={() => nav('/device')} className="mt-3 flex items-center gap-1 text-[14px] text-white/60 hover:text-white"><ArrowLeft size={16} />EIGHT One</button>
        <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-black hairline">
              <AnimatePresence mode="wait">
                <motion.img key={img} src={GALLERY[img]} alt="EIGHT One product render" className="absolute inset-0 h-full w-full object-cover" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} />
              </AnimatePresence>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {GALLERY.map((g, i) => (
                <button key={g} onClick={() => setImg(i)} aria-label={`View image ${i + 1}`} className={`aspect-[16/10] overflow-hidden rounded-xl transition ${img === i ? 'ring-2 ring-white' : 'opacity-50 ring-1 ring-white/10 hover:opacity-80'}`}>
                  <Img src={g} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="eyebrow">Concept hardware</div>
            <h1 className="mt-2 font-display text-[40px] leading-[1.02] sm:text-6xl">Designed to disappear.</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-white/65">EIGHT One is a soft, sensor-lined headband imagined for a whole other eight hours. Midnight-blue knit, an illuminated emblem, and nothing to remember once you’re asleep.</p>
            <div className="mt-6 flex items-baseline gap-3">
              <div className="font-display text-5xl">{price}</div>
              <div className="flex rounded-full bg-white/[0.06] p-0.5 text-xs hairline">
                {(['GBP', 'USD'] as const).map((r) => <button key={r} onClick={() => setRegion(r)} className={`rounded-full px-3 py-1 ${region === r ? 'bg-white text-night-950' : 'text-white/60'}`}>{r === 'GBP' ? 'UK' : 'US'}</button>)}
              </div>
            </div>
            <p className="mt-1 text-xs text-white/40">Illustrative pricing. Includes charging dock.</p>
            <button className="btn-primary mt-6 w-full sm:w-auto" disabled={state.ownsDevice} onClick={() => setCheckout({ name: 'EIGHT One wearable', price, detail: 'Midnight · includes charging dock' })}>
              {state.ownsDevice ? <><Check size={16} />Reserved</> : 'Reserve EIGHT One'}
            </button>
          </div>
        </div>

        <div className="mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([t, b]) => (
            <div key={t} className="card p-6"><div className="text-[16px] font-medium">{t}</div><p className="mt-1.5 text-[14px] leading-relaxed text-white/55">{b}</p></div>
          ))}
        </div>

        <div className="mt-12 card p-6">
          <div className="text-[15px] font-medium">Illustrative specifications</div>
          <dl className="mt-4 grid gap-x-10 gap-y-3 text-[14px] sm:grid-cols-2">
            {[['Weight', '38 g'], ['Sensors', '4-ch EEG, PPG, IMU, temperature'], ['Audio', 'Dual bone-conduction transducers'], ['Battery', 'Up to 2 nights'], ['Charging', 'Magnetic dock, USB-C'], ['Connectivity', 'Bluetooth LE 5.3'], ['Materials', 'Recycled knit, medical-grade silicone'], ['Sizes', 'S/M, M/L']].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-white/[0.06] pb-3"><dt className="text-white/50">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-white/40">EIGHT One is a speculative product concept. Specifications are illustrative and the device does not exist.</p>
        </div>
      </div>
      <Checkout item={checkout} onClose={() => setCheckout(null)} onSuccess={() => set((s) => ({ ...s, ownsDevice: true }))} />
    </div>
  );
}
