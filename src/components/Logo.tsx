import { motion, type Variants } from 'framer-motion';

const DRAW = { hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } } as unknown as Variants; // framer-motion's pathLength typing is overly narrow
const PATH = 'M32 32C24.5 32 20.5 27.6 20.5 22.3S24.5 12.5 32 12.5s11.5 4.5 11.5 9.8S39.5 32 32 32Zm0 0c-8.2 0-12.8 4.4-12.8 10S23.8 51.5 32 51.5s12.8-3.9 12.8-9.5S40.2 32 32 32Z';

export function Emblem({ size = 28, glow = false, draw = false, className = '', stroke = 3 }: { size?: number; glow?: boolean; draw?: boolean; className?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="eg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#b9a8ff" />
        </linearGradient>
        <filter id="eglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {draw ? (
        <motion.path d={PATH} fill="none" stroke="url(#eg)" strokeWidth={stroke} strokeLinecap="round" filter={glow ? 'url(#eglow)' : undefined}
          variants={DRAW} initial="hidden" animate="shown" transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1] }} />
      ) : (
        <path d={PATH} fill="none" stroke="url(#eg)" strokeWidth={stroke} strokeLinecap="round" filter={glow ? 'url(#eglow)' : undefined} />
      )}
    </svg>
  );
}

export function Wordmark({ size = 'md', showBy = true }: { size?: 'sm' | 'md' | 'lg' | 'xl'; showBy?: boolean }) {
  const t = { sm: 'text-[13px]', md: 'text-[15px]', lg: 'text-2xl', xl: 'text-5xl sm:text-6xl' }[size];
  const b = { sm: 'text-[9px]', md: 'text-[10px]', lg: 'text-xs', xl: 'text-sm' }[size];
  return (
    <span className="inline-flex items-baseline gap-2 select-none">
      <span className={`${t} font-medium tracking-brand text-white`} style={{ marginRight: '-0.42em' }}>EIGHT</span>
      {showBy && <span className={`${b} font-display italic text-white/55 tracking-wide`}>by Calm</span>}
    </span>
  );
}
