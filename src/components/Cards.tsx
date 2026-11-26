import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bookmark, Play, Sparkles } from 'lucide-react';
import { INTENSITY_LABEL, type Experience } from '../data/catalog';
import { Img } from './Img';
import { useStore } from '../state/store';
import type { ReactNode } from 'react';

type Variant = 'landscape' | 'poster' | 'wide' | 'square';

const SIZES: Record<Variant, string> = {
  landscape: 'w-[68vw] xs:w-[62vw] sm:w-[300px] lg:w-[320px] aspect-[16/10]',
  poster: 'w-[40vw] xs:w-[38vw] sm:w-[200px] lg:w-[220px] aspect-[2/3]',
  wide: 'w-[84vw] sm:w-[460px] lg:w-[520px] aspect-[16/9]',
  square: 'w-[44vw] sm:w-[220px] aspect-square',
};

export function ExperienceCard({ e, variant = 'landscape', badge, progress, to }: { e: Experience; variant?: Variant; badge?: ReactNode; progress?: number; to?: string }) {
  const { isSaved } = useStore();
  return (
    <Link to={to ?? `/experience/${e.id}`} className={`group relative block shrink-0 snap-start ${SIZES[variant]}`}>
      <motion.div whileTap={{ scale: 0.97 }} className="relative h-full w-full overflow-hidden rounded-2xl bg-night-800 hairline">
        <Img src={e.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" />
        <div className="absolute inset-0 bg-gradient-to-t from-night-950/95 via-night-950/20 to-transparent" />
        {badge && <div className="absolute left-3 top-3">{badge}</div>}
        {progress !== undefined && <div className="absolute inset-0 grid place-items-center"><span className="grid h-11 w-11 place-items-center rounded-full bg-black/35 ring-1 ring-white/30 backdrop-blur-md transition group-hover:scale-110 group-hover:bg-white group-hover:text-night-950"><Play size={16} className="ml-0.5 fill-current" /></span></div>}
        {isSaved(e.id) && (
          <div className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full glass"><Bookmark size={13} className="fill-white" /></div>
        )}
        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white/55">{e.franchise ?? e.category}</div>
          <div className={`font-display leading-[1.05] text-white ${variant === 'poster' ? 'text-[22px]' : variant === 'wide' ? 'text-[28px] sm:text-[32px]' : 'text-[22px] sm:text-[24px]'}`}>{e.title}</div>
          {variant === 'wide' ? <p className="mt-1.5 line-clamp-2 max-w-md text-[13px] text-white/65">{e.tagline}</p> : variant !== 'poster' && progress === undefined && (
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-white/50"><span>{e.duration} min</span><span className="text-white/25">·</span><span>{INTENSITY_LABEL[e.intensity]}</span><span className="text-white/25">·</span><span className="truncate">{e.tags[0]}</span></div>
          )}
          {progress !== undefined && (
            <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} /></div>
          )}
        </div>
        <div className="absolute right-3 bottom-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-night-950 opacity-0 transition group-hover:opacity-100 max-lg:hidden">
          <Play size={15} className="ml-0.5 fill-night-950" />
        </div>
      </motion.div>
    </Link>
  );
}

export function Rail({ title, subtitle, children, action }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="mt-9 sm:mt-12">
      <div className="mb-3.5 flex items-end justify-between px-5 sm:px-8 lg:px-8">
        <div>
          <h2 className="text-[19px] font-medium tracking-tight sm:text-[21px]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] text-white/45">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1 sm:gap-4 sm:scroll-px-8 sm:px-8 lg:scroll-px-8 lg:px-8">
        {children}
      </div>
    </section>
  );
}

export function Pill({ children, tone = 'glass' }: { children: ReactNode; tone?: 'glass' | 'live' | 'light' }) {
  const cls = tone === 'live' ? 'bg-[#ff4d6d]/90 text-white' : tone === 'light' ? 'bg-white text-night-950' : 'glass text-white/90 hairline';
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${cls}`}>{children}</span>;
}

export function LiveBadge({ label = 'Live' }: { label?: string }) {
  return (
    <Pill tone="live"><span className="live-dot h-1.5 w-1.5 rounded-full bg-white" />{label}</Pill>
  );
}

export function CreatedBadge() {
  return <Pill><Sparkles size={10} />For you</Pill>;
}

export function SimTag({ className = '' }: { className?: string }) {
  return <span className={`rounded-full border border-white/15 px-2 py-[2px] text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45 ${className}`}>Simulated</span>;
}
