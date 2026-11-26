import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Crown, GraduationCap, Info, Presentation, Radio, RotateCcw, Shield, Sun, Trash2 } from 'lucide-react';
import { useStore } from '../state/store';
import { Toggle } from '../components/Toggle';
import { Emblem } from '../components/Logo';
import { ambient } from '../lib/audio';
import type { ReactNode } from 'react';

const TIER_NAME = { none: 'No membership', standard: 'EIGHT Standard', premium: 'EIGHT Premium', ultimate: 'EIGHT Ultimate' };

export default function Profile() {
  const { state, set, reset, toast } = useStore();
  const nav = useNavigate();
  const p = state.prefs;

  return (
    <div className="mx-auto max-w-2xl px-5 pt-[84px] sm:px-8 lg:pt-[104px]">
      <div className="flex items-center gap-4">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[#dfe7fb] via-[#8193c9] to-[#27345c] font-display text-4xl ring-1 ring-white/20">{state.name.slice(0, 1).toUpperCase()}</div>
        <div className="flex-1">
          <input value={state.name} onChange={(e) => set((s) => ({ ...s, name: e.target.value.slice(0, 24) || '' }))} onBlur={() => !state.name.trim() && set((s) => ({ ...s, name: 'Alex' }))}
            aria-label="Your name" className="w-full bg-transparent font-display text-[32px] leading-none outline-none" />
          <div className="mt-1 text-[13px] text-white/50">{TIER_NAME[state.tier]} · {state.nights.length} nights</div>
        </div>
      </div>

      <Group>
        <Row to="/membership" icon={<Crown size={18} className="text-dawn" />} label="Membership" value={TIER_NAME[state.tier]} />
        <Row to="/device" icon={<Emblem size={18} stroke={4} />} label="EIGHT One" value={state.paired ? 'Connected · simulated' : 'Not paired'} />
        <Row to="/live" icon={<Radio size={18} />} label="EIGHT Live" value={`${state.liveScheduled.length} scheduled`} />
        <Row to="/learn" icon={<GraduationCap size={18} />} label="EIGHT Learn" value={`${state.learnStreak} night streak`} />
        <Row to="/morning" icon={<Sun size={18} />} label="This morning" />
      </Group>

      <h2 className="mt-9 mb-3 flex items-center gap-2 eyebrow"><Shield size={13} />Sleep protection</h2>
      <Group>
        <SwitchRow label="Pause everything if I seem restless" on={p.wakeIfRestless} onChange={(v) => set((s) => ({ ...s, prefs: { ...s.prefs, wakeIfRestless: v } }))} />
        <SwitchRow label="Stay silent during deep sleep" on={p.quietDuringDeep} onChange={(v) => set((s) => ({ ...s, prefs: { ...s.prefs, quietDuringDeep: v } }))} />
        <div className="flex items-center justify-between px-4 py-3.5 text-[15px]">
          <span>Fade audio after</span>
          <div className="flex gap-1">{[20, 45, 90].map((m) => <button key={m} onClick={() => set((s) => ({ ...s, prefs: { ...s.prefs, audioFadeMinutes: m } }))} className={`rounded-full px-3 py-1 text-xs ${p.audioFadeMinutes === m ? 'bg-white text-night-950' : 'bg-white/10'}`}>{m}m</button>)}</div>
        </div>
      </Group>

      <h2 className="mt-9 mb-3 eyebrow">Prototype</h2>
      <Group>
        <button onClick={() => window.dispatchEvent(new CustomEvent('eight:presenter'))} className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15px] hover:bg-white/[0.03]"><Presentation size={18} />Presenter mode<ChevronRight size={16} className="ml-auto text-white/30" /></button>
        <button onClick={() => { set((s) => ({ ...s, onboarded: false })); nav('/welcome'); }} className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15px] hover:bg-white/[0.03]"><RotateCcw size={18} />Replay onboarding</button>
        <button onClick={() => { if (window.confirm('Reset EIGHT and clear all local data?')) { ambient.stop(); reset(); toast('Prototype reset'); nav('/welcome'); } }} className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15px] text-[#ff8da1] hover:bg-white/[0.03]"><Trash2 size={18} />Reset all data</button>
      </Group>

      <div className="mt-9 flex gap-3 rounded-2xl bg-white/[0.03] p-4 text-xs leading-relaxed text-white/50 hairline">
        <Info size={16} className="shrink-0" />
        <p>EIGHT by Calm is a speculative concept prototype. It does not perform neurological stimulation, detect sleep or deliver dreams. Device and sleep data are simulated. Franchise titles are illustrative and not licensed. Your journal and preferences are stored only in this browser.</p>
      </div>
    </div>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <div className="mt-6 divide-y divide-white/[0.06] overflow-hidden rounded-2xl bg-white/[0.04] hairline">{children}</div>;
}

function Row({ to, icon, label, value }: { to: string; icon: ReactNode; label: string; value?: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-4 py-3.5 text-[15px] transition hover:bg-white/[0.03]">
      <span className="grid w-5 place-items-center">{icon}</span>{label}
      <span className="ml-auto truncate pl-3 text-[13px] text-white/45">{value}</span>
      <ChevronRight size={16} className="shrink-0 text-white/30" />
    </Link>
  );
}

function SwitchRow({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return <div className="flex items-center justify-between gap-4 px-4 py-3 text-[15px]"><span>{label}</span><Toggle label={label} on={on} onChange={onChange} /></div>;
}
