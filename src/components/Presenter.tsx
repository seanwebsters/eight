import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Bluetooth, Database, FastForward, Presentation, RotateCcw, SkipForward, Sun } from 'lucide-react';
import { Sheet } from './Sheet';
import { useStore } from '../state/store';
import { ambient } from '../lib/audio';

const JOURNEY = [
  { label: 'Cinematic onboarding', to: '/welcome', time: '0:00' },
  { label: 'Home: tonight’s line-up', to: '/', time: '0:20' },
  { label: 'A Night on Pandora', to: '/experience/pandora', time: '0:40' },
  { label: 'EIGHT Create', to: '/create', time: '1:00' },
  { label: 'EIGHT Live & Learn', to: '/live', time: '1:25' },
  { label: 'EIGHT One wearable', to: '/device', time: '1:40' },
  { label: 'Tonight’s preparation', to: '/tonight/pandora', time: '1:55' },
  { label: 'Morning Replay', to: '/morning', time: '2:25' },
  { label: 'My Nights', to: '/nights', time: '2:45' },
];

export function ConceptBadge() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '`' || (e.shiftKey && e.key.toLowerCase() === 'p')) setOpen((o) => !o);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('eight:presenter', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('eight:presenter', onOpen); };
  }, []);
  const dim = pathname === '/night';
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Concept prototype — open presenter controls"
        className={`fixed left-1/2 z-[60] -translate-x-1/2 rounded-full border border-white/10 bg-night-950/60 px-2.5 py-[3px] text-[9px] font-semibold uppercase tracking-[0.2em] text-white/55 backdrop-blur-md transition hover:text-white lg:hidden ${dim ? 'opacity-40' : ''}`}
        style={{ top: 'calc(env(safe-area-inset-top) + 6px)' }}
      >
        Concept prototype
      </button>
      <button
        onClick={() => setOpen(true)}
        aria-label="Concept prototype · simulated — open presenter controls"
        className={`fixed left-1/2 top-[5px] z-[60] hidden -translate-x-1/2 rounded-full border border-white/10 bg-night-950/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55 backdrop-blur-md transition hover:text-white lg:block ${dim ? 'opacity-40' : ''}`}
      >
        Concept prototype · Simulated
      </button>
      <PresenterPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function PresenterPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const { set, reset, populateSample, completeNight, planTonight, state, toast } = useStore();
  const go = (to: string) => { onClose(); nav(to); };

  const actions = [
    { icon: SkipForward, label: 'Skip onboarding', run: () => { set((s) => ({ ...s, onboarded: true })); go('/'); } },
    { icon: Bluetooth, label: state.paired ? 'Disconnect wearable' : 'Connect wearable', run: () => { set((s) => ({ ...s, paired: !s.paired })); toast(state.paired ? 'EIGHT One disconnected' : 'EIGHT One connected · simulated'); } },
    { icon: Database, label: 'Populate dream history', run: () => { populateSample(); toast('Sample history added'); } },
    { icon: FastForward, label: 'Advance bedtime stage', run: () => { window.dispatchEvent(new CustomEvent('eight:advance')); onClose(); } },
    { icon: Sun, label: 'Jump to morning', run: () => {
      const t = state.tonight ?? { experienceId: 'pandora', intensity: 'balanced' as const, soundscape: 'forest' as const };
      planTonight(t);
      completeNight(t);
      ambient.stop();
      go('/morning');
    } },
    { icon: RotateCcw, label: 'Reset experience', run: () => { ambient.stop(); reset(); go('/welcome'); } },
  ];

  return (
    <Sheet open={open} onClose={onClose} title="Presenter mode" wide>
      <div className="rounded-2xl bg-lumen/10 p-4 text-[13px] leading-relaxed text-white/75 ring-1 ring-lumen/20">
        <strong className="font-medium text-white">EIGHT is a concept prototype.</strong> No neurological stimulation, sleep detection or dream delivery takes place. Device readings, sleep data, live-event cues and dream imagery are simulated, and franchise titles are illustrative concepts, not licensed partnerships. No payments are processed.
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {actions.map(({ icon: Icon, label, run }) => (
          <button key={label} onClick={run} className="flex flex-col items-start gap-3 rounded-2xl bg-white/[0.05] p-3.5 text-left text-[13px] font-medium hairline transition hover:bg-white/10">
            <Icon size={17} className="text-lumen" />{label}
          </button>
        ))}
      </div>

      <div className="mt-7 mb-3 flex items-center gap-2 eyebrow"><Presentation size={13} />Three-minute journey</div>
      <ol className="divide-y divide-white/[0.06] rounded-2xl bg-white/[0.03] hairline">
        {JOURNEY.map((j, i) => (
          <li key={j.to}>
            <button onClick={() => {
              if (j.to === '/morning' && !state.lastNightId) {
                const t = { experienceId: 'pandora', intensity: 'balanced' as const, soundscape: 'forest' as const };
                planTonight(t); completeNight(t);
              }
              if (j.to !== '/welcome') set((s) => ({ ...s, onboarded: true }));
              go(j.to);
            }} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[14px] transition hover:bg-white/[0.04]">
              <span className="w-5 text-xs tabular-nums text-white/35">{i + 1}</span>
              <span className="flex-1">{j.label}</span>
              <span className="text-xs tabular-nums text-white/35">{j.time}</span>
              <ArrowRight size={14} className="text-white/35" />
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-white/40">Tip: press <kbd className="rounded bg-white/10 px-1.5">`</kbd> or <kbd className="rounded bg-white/10 px-1.5">Shift + P</kbd> to open this panel at any time.</p>
    </Sheet>
  );
}
