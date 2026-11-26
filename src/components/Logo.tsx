import { motion } from 'framer-motion';
import { useId } from 'react';

/*
 * EIGHT brand marks, from the supplied logo lockup:
 *   [neon figure-eight]  E I G H T  |  by [Calm app icon]
 * Large emblems use the neon raster cut from the master artwork (/eight-emblem.png);
 * small ones use a matching vector so the stroke stays crisp at icon sizes.
 */

const EMBLEM_RATIO = 290 / 410; // width / height of the neon raster
const PATH = 'M32 31C22 25 20.5 8.5 32 8.5S42 25 32 31C20 37.5 19.5 55.5 32 55.5S44 37.5 32 31Z';

export function Emblem({ size = 28, glow = false, draw = false, className = '', stroke = 3 }: { size?: number; glow?: boolean; draw?: boolean; className?: string; stroke?: number }) {
  const uid = useId().replace(/:/g, '');
  if (size >= 44) {
    const img = (
      <img src="/eight-emblem.png" alt="" aria-hidden draggable={false} className={`select-none ${className}`} style={{ height: size * 1.35, width: size * 1.35 * EMBLEM_RATIO }} />
    );
    if (!draw) return img;
    return (
      <motion.span className="inline-block" initial={{ opacity: 0, scale: 0.92, filter: 'blur(14px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}>
        {img}
      </motion.span>
    );
  }
  const id = `e${uid}`;
  return (
    <svg width={size * 0.72} height={size} viewBox="9 4 46 56" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2F4FA" />
          <stop offset="1" stopColor="#D9E2F8" />
        </linearGradient>
        <filter id={`${id}f`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.78  0 0 0 0 0.84  0 0 0 0 0.98  0 0 0 0.45 0" result="c" />
          <feMerge><feMergeNode in="c" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={PATH} fill="none" stroke={`url(#${id}s)`} strokeWidth={stroke * 1.15} strokeLinecap="round" filter={glow ? `url(#${id}f)` : undefined} />
    </svg>
  );
}

const WM = {
  sm: { text: 'text-[13px]', by: 'text-[11px]', icon: 20, bar: 'h-4', gap: 'gap-2.5' },
  md: { text: 'text-[16px]', by: 'text-[13px]', icon: 26, bar: 'h-5', gap: 'gap-3' },
  lg: { text: 'text-[26px]', by: 'text-[18px]', icon: 42, bar: 'h-9', gap: 'gap-4' },
  xl: { text: 'text-[30px] sm:text-[44px]', by: 'text-[20px] sm:text-[26px]', icon: 52, bar: 'h-12 sm:h-16', gap: 'gap-4 sm:gap-6' },
};

export function CalmIcon({ size = 24, className = '' }: { size?: number; className?: string }) {
  return <img src="/calm-icon.png" alt="Calm" width={size} height={size} draggable={false} className={`shrink-0 select-none ${className}`} style={{ width: size, height: size }} />;
}

/** EIGHT | by [Calm] — the horizontal lockup without the emblem. */
export function Wordmark({ size = 'md', showBy = true }: { size?: 'sm' | 'md' | 'lg' | 'xl'; showBy?: boolean }) {
  const s = WM[size];
  return (
    <span className={`inline-flex items-center ${s.gap} select-none font-brand`}>
      <span className={`${s.text} font-light leading-none tracking-brand text-white`} style={{ marginRight: '-0.5em' }}>EIGHT</span>
      {showBy && (
        <>
          <span className={`${s.bar} w-px bg-gradient-to-b from-white/10 via-white/50 to-white/10`} aria-hidden />
          <span className={`inline-flex items-center ${size === 'sm' ? 'gap-1.5' : 'gap-2.5'}`}>
            <span className={`${s.by} font-normal leading-none text-white/90`}>by</span>
            <CalmIcon size={s.icon} className={size === 'xl' ? 'rounded-[22%] sm:!h-16 sm:!w-16' : 'rounded-[22%]'} />
          </span>
        </>
      )}
    </span>
  );
}

/** Full lockup: emblem + wordmark. */
export function Lockup({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const e = { sm: 22, md: 28, lg: 40 }[size];
  return (
    <span className="inline-flex items-center gap-3">
      <Emblem size={e} glow />
      <Wordmark size={size} />
    </span>
  );
}
