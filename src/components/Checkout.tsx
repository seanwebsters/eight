import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CreditCard, Lock } from 'lucide-react';
import { Sheet } from './Sheet';
import { Emblem } from './Logo';

export interface CheckoutItem { name: string; price: string; cadence?: string; detail?: string }

export function Checkout({ item, onClose, onSuccess }: { item: CheckoutItem | null; onClose: () => void; onSuccess: () => void }) {
  const [step, setStep] = useState<'review' | 'processing' | 'done'>('review');
  useEffect(() => { if (item) setStep('review'); }, [item]);
  useEffect(() => {
    if (step !== 'processing') return;
    const t = window.setTimeout(() => { setStep('done'); onSuccess(); }, 1500);
    return () => window.clearTimeout(t);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Sheet open={!!item} onClose={onClose} title={step === 'done' ? '' : 'Checkout'}>
      {item && step === 'review' && (
        <div>
          <div className="rounded-2xl bg-white/[0.05] p-4 hairline">
            <div className="flex items-start justify-between gap-4">
              <div><div className="text-[15px] font-medium">{item.name}</div>{item.detail && <div className="mt-0.5 text-xs text-white/50">{item.detail}</div>}</div>
              <div className="text-right"><div className="text-[15px] font-medium">{item.price}</div>{item.cadence && <div className="text-xs text-white/50">{item.cadence}</div>}</div>
            </div>
          </div>
          <div className="mt-4 eyebrow">Payment method</div>
          <div className="mt-2 flex items-center gap-3 rounded-2xl bg-white/[0.05] p-4 hairline">
            <CreditCard size={20} className="text-white/60" />
            <div className="flex-1"><div className="text-[14px]">Demo card •••• 4242</div><div className="text-xs text-white/45">Not a real payment method</div></div>
            <Check size={16} className="text-lumen" />
          </div>
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-lumen/10 p-3 text-xs leading-relaxed text-white/70 ring-1 ring-lumen/20">
            <Lock size={13} className="mt-0.5 shrink-0" />Simulated checkout. No payment will be taken and no order will be placed. Prices are illustrative.
          </p>
          <button className="btn-primary mt-5 w-full" onClick={() => setStep('processing')}>Confirm · {item.price}</button>
        </div>
      )}
      {step === 'processing' && (
        <div className="grid place-items-center py-14 text-center">
          <div className="pulse-soft"><Emblem size={56} glow /></div>
          <div className="mt-5 text-[15px] text-white/70">Confirming (simulated)…</div>
        </div>
      )}
      {item && step === 'done' && (
        <div className="grid place-items-center py-8 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12 }} className="grid h-20 w-20 place-items-center rounded-full bg-white text-night-950"><Check size={36} strokeWidth={2.5} /></motion.div>
          <h3 className="mt-6 font-display text-4xl">You’re all set.</h3>
          <p className="mt-2 max-w-xs text-[14px] text-white/55">{item.name} is now active in this prototype. Nothing was charged.</p>
          <button className="btn-primary mt-6 w-full" onClick={onClose}>Done</button>
        </div>
      )}
    </Sheet>
  );
}
