// Deterministic, plausible-looking (but entirely simulated) sleep architecture.
export function rng(seed: number) {
  let t = seed >>> 0 || 1;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export const STAGE_NAMES = ['Awake', 'REM', 'Light', 'Deep'] as const;

/** One value per 10 minutes. 0 awake, 1 REM, 2 light, 3 deep. */
export function hypnogram(seed: number, minutes: number): number[] {
  const r = rng(seed);
  const n = Math.round(minutes / 10);
  const out: number[] = [0, 2];
  let cycle = 0;
  while (out.length < n) {
    const deep = Math.max(0, 4 - cycle - (r() < 0.4 ? 1 : 0));
    const rem = Math.min(5, 1 + cycle + (r() < 0.5 ? 1 : 0));
    for (let i = 0; i < 2; i++) out.push(2);
    for (let i = 0; i < deep; i++) out.push(3);
    out.push(2);
    for (let i = 0; i < rem; i++) out.push(1);
    if (r() < 0.25) out.push(0);
    cycle++;
  }
  out.length = n;
  out[n - 1] = 0;
  return out;
}

export function stageTotals(stages: number[]) {
  const t = [0, 0, 0, 0];
  stages.forEach((s) => (t[s] += 10));
  return t;
}

export const fmtDuration = (min: number) => `${Math.floor(min / 60)}h ${String(Math.round(min % 60)).padStart(2, '0')}m`;

export function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
