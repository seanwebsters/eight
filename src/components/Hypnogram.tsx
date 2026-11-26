import { motion } from 'framer-motion';
import { STAGE_NAMES } from '../lib/sleep';

const COLORS = ['#7d7d7d', '#E8D8C3', '#9c8f7d', '#4f483f'];

/** Simulated sleep-stage timeline. One sample per 10 minutes. */
export function Hypnogram({ stages, start = '23:10', compact = false }: { stages: number[]; start?: string; compact?: boolean }) {
  const W = 600;
  const H = compact ? 80 : 150;
  const rowH = H / 4;
  const w = W / stages.length;
  const [sh, sm] = start.split(':').map(Number);
  const ticks = Array.from({ length: Math.floor(stages.length / 6) + 1 }, (_, i) => i * 6);
  return (
    <div>
      <div className="flex gap-3">
        {!compact && (
          <div className="flex flex-col justify-around text-[10px] text-white/45" style={{ height: H }}>
            {STAGE_NAMES.map((n) => <span key={n}>{n}</span>)}
          </div>
        )}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full" style={{ height: H }} role="img" aria-label="Simulated sleep stages through the night">
          {[0, 1, 2, 3].map((r) => <line key={r} x1="0" x2={W} y1={r * rowH + rowH / 2} y2={r * rowH + rowH / 2} stroke="rgba(255,255,255,0.05)" />)}
          {stages.map((s, i) => (
            <motion.rect key={i} x={i * w} y={s * rowH + rowH * 0.18} width={w + 0.6} height={rowH * 0.64} rx={Math.min(4, w / 2)} fill={COLORS[s]}
              initial={{ opacity: 0, scaleY: 0 }} animate={{ opacity: 1, scaleY: 1 }} transition={{ delay: i * 0.008, duration: 0.4 }} style={{ transformOrigin: `${i * w}px ${s * rowH + rowH / 2}px` }} />
          ))}
        </svg>
      </div>
      {!compact && (
        <div className="relative mt-2 ml-[46px] h-4 text-[10px] text-white/40">
          {ticks.map((t) => {
            const mins = sh * 60 + sm + t * 10;
            const label = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
            return <span key={t} className="absolute -translate-x-1/2" style={{ left: `${(t / stages.length) * 100}%` }}>{label}</span>;
          })}
        </div>
      )}
    </div>
  );
}

export const STAGE_COLORS = COLORS;
