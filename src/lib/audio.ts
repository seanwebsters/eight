// A small procedural ambient engine built on the Web Audio API.
// Every soundscape is synthesised live in the browser: no audio files, no network.
import type { SoundscapeId } from '../data/catalog';

class Ambient {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private nodes: AudioNode[] = [];
  private timers: number[] = [];
  current: SoundscapeId | null = null;
  volume = 0.6;
  private listeners = new Set<() => void>();

  subscribe(fn: () => void) { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; }
  private emit() { this.listeners.forEach((f) => f()); }

  get playing() { return this.current !== null; }

  private ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  private noise(ctx: AudioContext, type: 'white' | 'pink' | 'brown') {
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let last = 0, b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (type === 'white') d[i] = w * 0.4;
        else if (type === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
        else { b0 = 0.997 * b0 + w * 0.029591; b1 = 0.985 * b1 + w * 0.032534; b2 = 0.95 * b2 + w * 0.048056; d[i] = (b0 + b1 + b2 + w * 0.05) * 0.9; }
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    return src;
  }

  private lfo(ctx: AudioContext, target: AudioParam, freq: number, depth: number) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.value = depth;
    o.connect(g).connect(target);
    o.start();
    this.nodes.push(o, g);
  }

  private pad(ctx: AudioContext, out: AudioNode, freqs: number[], level: number) {
    freqs.forEach((f, i) => {
      [-4, 4].forEach((det) => {
        const o = ctx.createOscillator();
        o.type = i === 0 ? 'sine' : 'triangle';
        o.frequency.value = f;
        o.detune.value = det;
        const g = ctx.createGain();
        g.gain.value = level / freqs.length;
        this.lfo(ctx, g.gain, 0.03 + i * 0.017, (level / freqs.length) * 0.6);
        o.connect(g).connect(out);
        o.start();
        this.nodes.push(o, g);
      });
    });
  }

  play(id: SoundscapeId) {
    const ctx = this.ensure();
    this.stopNodes(0.6);
    const master = ctx.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(this.volume, ctx.currentTime + 2.5);
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
    this.master = master;
    this.nodes.push(master, comp);

    const filt = (type: BiquadFilterType, f: number, q = 0.7) => {
      const b = ctx.createBiquadFilter();
      b.type = type; b.frequency.value = f; b.Q.value = q;
      this.nodes.push(b);
      return b;
    };
    const gain = (v: number) => { const g = ctx.createGain(); g.gain.value = v; this.nodes.push(g); return g; };

    if (id === 'rain') {
      const n = this.noise(ctx, 'pink');
      const hp = filt('highpass', 900); const lp = filt('lowpass', 7000);
      n.connect(hp).connect(lp).connect(gain(0.55)).connect(master); n.start(); this.nodes.push(n);
      const b = this.noise(ctx, 'brown');
      b.connect(filt('lowpass', 300)).connect(gain(0.35)).connect(master); b.start(); this.nodes.push(b);
      this.pad(ctx, master, [130.81, 196, 246.94], 0.05);
    } else if (id === 'ocean') {
      const n = this.noise(ctx, 'brown');
      const lp = filt('lowpass', 520);
      const g = gain(0.5);
      this.lfo(ctx, g.gain, 0.085, 0.42);
      this.lfo(ctx, lp.frequency, 0.085, 320);
      n.connect(lp).connect(g).connect(master); n.start(); this.nodes.push(n);
      this.pad(ctx, master, [110, 164.81, 220], 0.06);
    } else if (id === 'forest') {
      const n = this.noise(ctx, 'pink');
      const bp = filt('bandpass', 600, 0.5);
      const g = gain(0.28);
      this.lfo(ctx, g.gain, 0.05, 0.18);
      n.connect(bp).connect(g).connect(master); n.start(); this.nodes.push(n);
      this.pad(ctx, master, [146.83, 220, 293.66], 0.05);
      // distant crickets: amplitude-pulsed high tone, scheduled sparsely
      const chirp = () => {
        if (!this.ctx || this.current !== 'forest') return;
        const t = ctx.currentTime;
        const o = ctx.createOscillator(); o.frequency.value = 4200 + Math.random() * 600;
        const cg = ctx.createGain(); cg.gain.value = 0;
        for (let i = 0; i < 6; i++) { cg.gain.setValueAtTime(0.012, t + i * 0.06); cg.gain.setValueAtTime(0, t + i * 0.06 + 0.03); }
        o.connect(cg).connect(master); o.start(t); o.stop(t + 0.5);
        this.timers.push(window.setTimeout(chirp, 1800 + Math.random() * 3500));
      };
      this.timers.push(window.setTimeout(chirp, 1500));
    } else if (id === 'space') {
      this.pad(ctx, master, [55, 82.41, 110, 164.81], 0.32);
      const n = this.noise(ctx, 'brown');
      n.connect(filt('lowpass', 160)).connect(gain(0.18)).connect(master); n.start(); this.nodes.push(n);
    } else {
      const lp = filt('lowpass', 1400);
      lp.connect(master);
      this.pad(ctx, lp, [130.81, 164.81, 196, 246.94, 329.63], 0.3);
      const n = this.noise(ctx, 'pink');
      n.connect(filt('lowpass', 900)).connect(gain(0.05)).connect(master); n.start(); this.nodes.push(n);
    }
    this.current = id;
    this.emit();
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.2);
    this.emit();
  }

  private stopNodes(fade: number) {
    const nodes = this.nodes;
    const master = this.master;
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
    this.nodes = [];
    this.master = null;
    if (this.ctx && master) master.gain.setTargetAtTime(0, this.ctx.currentTime, fade / 3);
    window.setTimeout(() => nodes.forEach((n) => {
      try { (n as OscillatorNode).stop?.(); } catch { /* not a source */ }
      try { n.disconnect(); } catch { /* ignore */ }
    }), fade * 1000 + 200);
  }

  stop() {
    this.stopNodes(1.2);
    this.current = null;
    this.emit();
  }

  /** Short pure tone used by the audio calibration step. */
  tone(freq: number, ms = 600) {
    const ctx = this.ensure();
    const o = ctx.createOscillator(); o.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.18 * Math.max(this.volume, 0.3), ctx.currentTime + 0.05);
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + ms / 1000);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000 + 0.05);
  }
}

export const ambient = new Ambient();
