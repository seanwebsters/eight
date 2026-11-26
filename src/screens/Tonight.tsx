import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Pause, Play } from 'lucide-react';
import { INTENSITY_LABEL, SOUNDSCAPES, type Intensity, type SoundscapeId } from '../data/catalog';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { Emblem } from '../components/Logo';
import { Segmented, Toggle } from '../components/Toggle';
import { Sheet } from '../components/Sheet';
import { PairingFlow } from '../components/Pairing';
import { SimTag } from '../components/Cards';
import { TitleTreatment } from '../components/TitleTreatment';
import { ambient } from '../lib/audio';
import { useAmbient } from '../lib/useAmbient';
import { clock } from '../lib/time';
import { Bars } from './Create';

export default function Tonight() {
  const { id = '' } = useParams();
  const { getExperience, state, set, planTonight } = useStore();
  const e = getExperience(id);
  const nav = useNavigate();
  const audio = useAmbient();
  const preset = state.tonight?.experienceId === id ? state.tonight : null;
  const [intensity, setIntensity] = useState<Intensity>(preset?.intensity ?? e?.intensity ?? 'balanced');
  const [sound, setSound] = useState<SoundscapeId>(preset?.soundscape ?? e?.soundscape ?? 'pad');
  const [pairing, setPairing] = useState(false);

  if (!e) return <div className="grid h-screen place-items-center"><button className="btn-secondary" onClick={() => nav('/')}>Back home</button></div>;

  const wake = new Date();
  wake.setHours(7, 0, 0, 0);
  if (wake.getTime() - Date.now() < 3 * 3600_000) wake.setDate(wake.getDate() + 1);
  const hours = Math.min(9.5, (wake.getTime() - Date.now()) / 3600_000);

  const begin = () => {
    planTonight({ experienceId: e.id, intensity, soundscape: sound });
    ambient.play(sound);
    nav('/night');
  };
  const p = state.prefs;
  const setPref = (k: keyof typeof p, v: boolean | number) => set((s) => ({ ...s, prefs: { ...s.prefs, [k]: v } }));

  return (
    <div className="relative min-h-[100svh] bg-black">
      <div className="absolute inset-x-0 top-0 h-[78svh] overflow-hidden lg:fixed lg:inset-0 lg:h-auto">
        <Img src={e.art} alt="" className="h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-black/85 via-black/40 to-black/70 lg:block" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-36 pt-safe sm:px-8 lg:grid lg:min-h-screen lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:gap-20 lg:pb-10">
        <div>
          <button onClick={() => { audio.stop(); nav(-1); }} className="mt-10 flex items-center gap-0.5 text-[15px] text-ivory/80 hover:text-ivory lg:mt-0"><ChevronLeft size={20} />Back</button>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} className="pt-[24svh] lg:pt-16">
            <p className="max-w-sm text-[15px] font-medium leading-snug text-champagne">Tonight, you’re going somewhere extraordinary.</p>
            <div className="mt-4"><TitleTreatment e={e} size="xl" /></div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="tag">{e.duration} min, then rest</span>
              <span className="tag">Wake {clock(wake)}</span>
              <span className="tag">~{hours.toFixed(1)} h of sleep</span>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="mt-10 space-y-6 lg:mt-0">
          <div>
            <div className="mb-2 px-1 eyebrow">Wearable</div>
            <div className="flex items-center gap-3.5 rounded-[18px] bg-surface/90 p-4 backdrop-blur-xl">
              <div className="grid h-11 w-11 place-items-center rounded-[12px] bg-black"><Emblem size={22} /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[15px] font-medium">EIGHT One <SimTag /></div>
                <div className="text-[13px] text-ink">{state.paired ? 'Ready · 86% · good fit' : 'Not connected · audio-only tonight'}</div>
              </div>
              {state.paired ? <span className="h-2.5 w-2.5 rounded-full bg-[#30d158]" /> : <button className="rounded-full bg-champagne px-4 py-2 text-[13px] font-semibold text-black" onClick={() => setPairing(true)}>Connect</button>}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="eyebrow">Atmosphere</span>
              <button onClick={() => (audio.current ? audio.stop() : audio.play(sound))} className="flex items-center gap-1.5 text-[12px] font-medium text-ivory/85" aria-label={audio.current ? 'Stop preview' : 'Preview atmosphere'}>
                {audio.current ? <><Pause size={12} className="fill-ivory" />Stop</> : <><Play size={12} className="fill-ivory" />Preview</>}{audio.current && <Bars />}
              </button>
            </div>
            <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
              {(Object.keys(SOUNDSCAPES) as SoundscapeId[]).map((s) => (
                <button key={s} onClick={() => { setSound(s); if (audio.current) audio.play(s); }} className={`chip shrink-0 ${sound === s ? 'chip-active' : ''}`}>{SOUNDSCAPES[s].name}</button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 px-1 eyebrow">Intensity</div>
            <Segmented value={intensity} options={['gentle', 'balanced', 'vivid'] as const} onChange={setIntensity} labels={INTENSITY_LABEL} />
          </div>

          <div>
            <div className="mb-2 px-1 eyebrow">Sleep protection</div>
            <div className="divide-y divide-white/[0.06] overflow-hidden rounded-[18px] bg-surface/90 backdrop-blur-xl">
              {([['wakeIfRestless', 'Pause if I seem restless'], ['quietDuringDeep', 'Silence during deep sleep']] as const).map(([k, label]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-4 py-3 text-[15px]">
                  <span>{label}</span>
                  <Toggle label={label} on={p[k]} onChange={(v) => setPref(k, v)} />
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-[15px]">
                <span>Fade sound after</span>
                <div className="flex gap-1">
                  {[20, 45, 90].map((m) => <button key={m} onClick={() => setPref('audioFadeMinutes', m)} className={`rounded-full px-3 py-1 text-[12px] font-medium ${p.audioFadeMinutes === m ? 'bg-ivory text-black' : 'bg-white/[0.08] text-ink'}`}>{m}m</button>)}
                </div>
              </div>
            </div>
          </div>

          <button onClick={begin} className="btn-primary hidden h-14 w-full text-[16px] lg:inline-flex">Begin my night</button>
        </motion.div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/90 to-transparent px-5 pt-10 lg:hidden" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 18px)' }}>
        <button onClick={begin} className="btn-primary h-14 w-full text-[16px]">Begin my night</button>
      </div>

      <Sheet open={pairing} onClose={() => setPairing(false)} title="">
        <PairingFlow onDone={() => setPairing(false)} />
      </Sheet>
    </div>
  );
}
