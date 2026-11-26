import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useStore, type Tier } from '../state/store';
import { Checkout, type CheckoutItem } from '../components/Checkout';
import { Img } from '../components/Img';
import { ART } from '../data/art';

const TIERS: { id: Exclude<Tier, 'none'>; name: string; price: string; tagline: string; features: string[]; featured?: boolean }[] = [
  { id: 'standard', name: 'EIGHT Standard', price: '£9.99', tagline: 'Every night, somewhere new.', features: ['Full Originals & destinations', 'Ambient soundscapes', 'Dream journal', 'EIGHT Learn · 1 subject'] },
  { id: 'premium', name: 'EIGHT Premium', price: '£19.99', tagline: 'Your dreams, made to measure.', features: ['Everything in Standard', 'Unlimited EIGHT Create', 'Morning Replay', 'EIGHT Learn · all subjects', 'Blockbuster worlds (concept)'], featured: true },
  { id: 'ultimate', name: 'EIGHT Ultimate', price: '£29.99', tagline: 'The whole other eight hours.', features: ['Everything in Premium', 'EIGHT Live scheduling', 'Multi-night series', 'Family profiles (up to 4)', 'Early access to new worlds'] },
];

export default function Membership() {
  const { state, set, toast } = useStore();
  const [item, setItem] = useState<(CheckoutItem & { tier?: Tier; device?: boolean }) | null>(null);

  return (
    <div>
      <section className="relative overflow-hidden pt-[60px] lg:pt-[80px]">
        <Img src={ART.moonclouds} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-night-950/40 to-night-950" />
        <div className="relative mx-auto max-w-3xl px-5 py-14 text-center sm:py-20">
          <div className="eyebrow">Membership</div>
          <h1 className="mt-3 font-display text-[40px] leading-[1.02] text-balance sm:text-6xl">Choose your nights.</h1>
          <p className="mx-auto mt-4 max-w-md text-[15px] text-white/60">Illustrative pricing for a future product. Checkout is simulated and no payment is taken.</p>
          {state.tier !== 'none' && <div className="mt-5 inline-flex rounded-full bg-white/10 px-4 py-1.5 text-[13px] hairline">Current plan: {TIERS.find((t) => t.id === state.tier)?.name}</div>}
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:px-8 lg:grid-cols-3">
        {TIERS.map((t, i) => {
          const current = state.tier === t.id;
          return (
            <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className={`relative flex flex-col rounded-3xl p-6 ${t.featured ? 'bg-gradient-to-b from-[#152040] to-night-850 ring-1 ring-lumen/40' : 'bg-white/[0.04] hairline'}`}>
              {t.featured && <div className="absolute -top-3 left-6 rounded-full bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-night-950">Most loved</div>}
              <div className="text-[15px] font-medium">{t.name}</div>
              <div className="mt-1 text-[13px] text-white/50">{t.tagline}</div>
              <div className="mt-6 flex items-baseline gap-1"><span className="font-display text-5xl">{t.price}</span><span className="text-sm text-white/45">/month</span></div>
              <ul className="mt-6 flex-1 space-y-2.5">
                {t.features.map((f) => <li key={f} className="flex items-start gap-2.5 text-[14px] text-white/75"><Check size={16} className="mt-0.5 shrink-0 text-lumen" />{f}</li>)}
              </ul>
              <button disabled={current} onClick={() => setItem({ name: t.name, price: t.price, cadence: 'per month', detail: '7-night free trial · cancel anytime', tier: t.id })}
                className={`mt-7 w-full ${t.featured ? 'btn-primary' : 'btn-secondary'}`}>{current ? 'Your plan' : state.tier === 'none' ? 'Start free trial' : 'Switch plan'}</button>
            </motion.div>
          );
        })}
      </div>

      <div className="mx-auto mt-6 max-w-6xl px-5 sm:px-8">
        <div className="relative flex flex-col overflow-hidden rounded-3xl hairline sm:flex-row sm:items-center">
          <div className="relative aspect-[16/10] sm:aspect-auto sm:h-56 sm:w-1/2">
            <Img src={ART.device_pillow} alt="EIGHT One" className="h-full w-full object-cover" />
          </div>
          <div className="flex-1 p-6">
            <div className="eyebrow">Hardware</div>
            <div className="mt-1 font-display text-3xl">EIGHT One wearable</div>
            <div className="mt-1 text-[14px] text-white/55">£299 · one-off · illustrative</div>
            <div className="mt-4 flex gap-2">
              <button className="btn-primary" disabled={state.ownsDevice} onClick={() => setItem({ name: 'EIGHT One wearable', price: '£299', detail: 'Midnight · includes dock', device: true })}>{state.ownsDevice ? 'Reserved' : 'Reserve'}</button>
              <Link to="/device/shop" className="btn-secondary">Learn more</Link>
            </div>
          </div>
        </div>
        {state.tier !== 'none' && <button className="btn-ghost mx-auto mt-6 flex" onClick={() => { set((s) => ({ ...s, tier: 'none' })); toast('Membership cancelled (simulated)'); }}>Cancel membership</button>}
      </div>

      <Checkout item={item} onClose={() => setItem(null)} onSuccess={() => {
        if (item?.device) set((s) => ({ ...s, ownsDevice: true }));
        if (item?.tier) set((s) => ({ ...s, tier: item.tier as Tier }));
      }} />
    </div>
  );
}
