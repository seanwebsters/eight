import { useEffect, useState } from 'react';

// Events are scheduled relative to when the prototype was opened, so countdowns are always live.
const BASE = Date.now();

export function eventTime(offsetMinutes: number) {
  return new Date(BASE + offsetMinutes * 60_000);
}

export function useCountdown(offsetMinutes: number) {
  const target = BASE + offsetMinutes * 60_000;
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return target - now;
}

export function fmtCountdown(ms: number) {
  if (ms <= 0) {
    const m = Math.floor(-ms / 60_000);
    return `${m}′ elapsed`;
  }
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `In ${d}d ${h}h`;
  if (h > 0) return `In ${h}h ${String(m).padStart(2, '0')}m`;
  return `In ${m}:${String(s % 60).padStart(2, '0')}`;
}

export function clock(d: Date) {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
