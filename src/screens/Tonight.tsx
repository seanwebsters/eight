import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlarmClock, ChevronLeft, Clock, Pause, Play, Shield } from 'lucide-react';
import { INTENSITY_LABEL, SOUNDSCAPES, type Intensity, type SoundscapeId } from '../data/catalog';
import { useStore } from '../state/store';
import { Img } from '../components/Img';
import { Emblem } from '../components/Logo';
import { Segmented, Toggle } from '../components/Toggle';
import { Sheet } from '../components/Sheet';
import { PairingFlow } from '../components/Pairing';
import { SimTag } from '../components/Cards';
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
    <div className="relative min-h-[100svh] bg-night-950">
      <div className="fixed inset-0">
        <Img src={e.art} alt="" className="h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-b from-night-950/50 via-night-950/70 to-night-950" />
        <div className="absolute inset-0 bg-night-950/30 lg:bg-gradient-to-r lg:from-night-950/90 lg:via-night-950/50 lg:to-transparent" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-40 pt-safe sm:px-8 lg:grid lg:grid-cols-[1fr_440px] lg:gap-16 lg:pb-16">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center">
          <button onClick={() => { audio.stop(); nav(-1); }} className="mt-9 flex items-center gap-1 text-[14px] text-white/70 hover:text-white lg:absolute lg:top-6"><ChevronLeft size={18} />Back</button>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} className="pt-[22vh] lg:pt-0">
            <div className="eyebrow">Tonight’s experience</div>
            <h1 className="mt-3 font-display text-[40px] leading-[1.02] text-balance sm:text-6xl">{e.title}</h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/65">{e.tagline}</p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-white/60">
              <span className="flex items-center gap-1.5"><Clock size={14} />{e.duration} min guided, then rest</span>
              <span className="flex items-center gap-1.5"><AlarmClock size={14} />Wake {clock(wake)} · ~{hours.toFixed(1)}h</span>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.9 }} className="mt-10 space-y-3 lg:mt-0 lg:py-20">
          {/* Wearable */}
          <div className="rounded-3xl glass p-5 hairline">
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-night-700"><Emblem size={26} glow={state.paired} /></div>
              <div className="flex-1">
                <div className="flex items-center gap-2 text-[15px] font-medium">EIGHT One <SimTag /></div>
                <div className="text-[13px] text-white/55">{state.paired ? 'Connected · 86% battery · good fit' : 'Not connected'}</div>
              </div>
              {!state.paired && <button className="rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-night-950" onClick={() => setPairing(true)}>Pair</button>}
              {state.paired && <span className="h-2.5 w-2.5 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.8)]" />}
            </div>
            {state.paired && (
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] text-white/50">
                {[['EEG', 'Ready'], ['Heart', '62 bpm'], ['Sleep sensing', 'Armed']].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-white/[0.05] py-2"><div className="text-[13px] font-medium text-white">{v}</div>{k}</div>
                ))}
              </div>
            )}
            {!state.paired && <p className="mt-3 text-xs text-white/45">You can still begin: the bedtime experience will run as an audio-only simulation.</p>}
          </div>

          {/* Soundscape */}
          <div className="rounded-3xl glass p-5 hairline">
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-medium">Soundscape</div>
              <button onClick={() => (audio.current ? audio.stop() : audio.play(sound))} className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15" aria-label={audio.current ? 'Stop preview' : 'Preview soundscape'}>
                {audio.current ? <><Pause size={12} className="fill-white" />Stop</> : <><Play size={12} className="fill-white" />Preview</>}
                {audio.current && <Bars />}
              </button>
            </div>
            <div className="no-scrollbar -mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5">
              {(Object.keys(SOUNDSCAPES) as SoundscapeId[]).map((s) => (
                <button key={s} onClick={() => { setSound(s); if (audio.current) audio.play(s); }} className={`chip shrink-0 ${sound === s ? 'chip-active' : ''}`}>{SOUNDSCAPES[s].name}</button>
              ))}
            </div>
          </div>

          {/* Intensity */}
          <div className="rounded-3xl glass p-5 hairline">
            <div className="mb-3 text-[15px] font-medium">Experience intensity</div>
            <Segmented value={intensity} options={['gentle', 'balanced', 'vivid'] as const} onChange={setIntensity} labels={INTENSITY_LABEL} />
          </div>

          {/* Protection */}
          <div className="rounded-3xl glass p-5 hairline">
            <div className="mb-1 flex items-center gap-2 text-[15px] font-medium"><Shield size={16} className="text-lumen" />Sleep protection</div>
            <p className="mb-3 text-xs text-white/45">Your sleep always comes first. Simulated in this prototype.</p>
            {[
              ['wakeIfRestless', 'Pause everything if I seem restless'],
              ['quietDuringDeep', 'Stay silent during deep sleep'],
            ].map(([k, label]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                <span>{label}</span>
                <Toggle label={label} on={p[k as 'wakeIfRestless']} onChange={(v) => setPref(k as 'wakeIfRestless', v)} />
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
              <span>Fade audio after</span>
              <div className="flex gap-1">
                {[20, 45, 90].map((m) => (
                  <button key={m} onClick={() => setPref('audioFadeMinutes', m)} className={`rounded-full px-3 py-1 text-xs ${p.audioFadeMinutes === m ? 'bg-white text-night-950' : 'bg-white/10'}`}>{m}m</button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-night-950 via-night-950/90 to-transparent px-5 pb-safe pt-10 lg:left-auto lg:right-0 lg:w-[540px] lg:bg-none lg:pr-[max(2rem,calc((100vw-72rem)/2+2rem))]">
        <button onClick={begin} className="btn-primary mb-6 h-14 w-full text-[16px] shadow-[0_10px_50px_rgba(185,168,255,0.35)]">Begin my night</button>
      </div>

      <Sheet open={pairing} onClose={() => setPairing(false)} title="EIGHT One">
        <PairingFlow onDone={() => setPairing(false)} />
      </Sheet>
    </div>
  );
}
