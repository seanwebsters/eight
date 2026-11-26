import { Link } from 'react-router-dom';
import { Bookmark, ChevronRight, Play, Sparkles } from 'lucide-react';
import { INTENSITY_LABEL, type Experience } from '../data/catalog';
import { Img } from './Img';
import { TitleTreatment } from './TitleTreatment';
import { useStore } from '../state/store';
import type { ReactNode } from 'react';

type Variant = 'landscape' | 'poster' | 'wide' | 'square' | 'ranked' | 'tile';

export const metaLine = (e: Experience) => [`${e.duration} min`, INTENSITY_LABEL[e.intensity], e.tags[0]].filter(Boolean).join(' · ');

const W: Record<Variant, string> = {
  poster: 'w-[36vw] xs:w-[34vw] sm:w-[180px] lg:w-[200px] xl:w-[220px]',
  landscape: 'w-[64vw] xs:w-[60vw] sm:w-[300px] lg:w-[340px] xl:w-[380px]',
  wide: 'w-[86vw] sm:w-[520px] lg:w-[640px] xl:w-[720px]',
  square: 'w-[38vw] sm:w-[180px] lg:w-[200px]',
  ranked: '',
  tile: 'w-full',
};

function Saved({ id }: { id: string }) {
  const { isSaved } = useStore();
  if (!isSaved(id)) return null;
  return <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-black/55 backdrop-blur-md"><Bookmark size={11} className="fill-champagne text-champagne" /></span>;
}

/**
 * One card family, six personalities:
 *  poster   2:3 key art with the title treatment set into the image
 *  landscape 16:9 artwork, title + metadata set below (editorial, Apple TV)
 *  wide     large 16:9 feature with treatment and tagline over the art
 *  square   compact 1:1 artwork, label beneath
 *  ranked   Top-10 numeral beside a poster
 *  tile     fills its grid cell (Explore, libraries)
 */
export function ExperienceCard({ e, variant = 'landscape', badge, progress, to, rank, label }: { e: Experience; variant?: Variant; badge?: ReactNode; progress?: number; to?: string; rank?: number; label?: string }) {
  const href = to ?? `/experience/${e.id}`;
  const base = `group relative block shrink-0 snap-start press ${W[variant]}`;

  if (variant === 'ranked') {
    return (
      <Link to={href} className={`${base} flex items-end`}>
        <span aria-hidden className={`relative z-0 -mr-4 shrink-0 select-none text-right font-display text-[112px] font-bold leading-[0.78] tracking-[-0.08em] text-black sm:text-[140px] ${rank === 10 ? 'w-[86px] sm:w-[112px]' : 'w-[52px] sm:w-[68px]'}`}
          style={{ WebkitTextStroke: '1.5px rgba(242,244,250,0.5)' }}>{rank}</span>
        <div className="relative z-10 aspect-[2/3] w-[30vw] shrink-0 overflow-hidden sm:w-[150px] lg:w-[160px] rounded-[12px] bg-surface shadow-[0_10px_30px_rgba(3,5,12,0.6)]">
          <Img src={e.keyArt?.poster ?? e.art} alt={e.keyArt?.poster ? e.title : ''} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
          {!e.keyArt?.poster && <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />}
          <Saved id={e.id} />
          {!e.keyArt?.poster && <div className="absolute inset-x-2.5 bottom-2.5"><TitleTreatment e={e} size="xs" /></div>}
        </div>
      </Link>
    );
  }

  if (variant === 'poster') {
    return (
      <Link to={href} className={base}>
        <div className="relative aspect-[2/3] overflow-hidden rounded-[14px] bg-surface">
          <Img src={e.keyArt?.poster ?? e.art} alt={e.keyArt?.poster ? e.title : ''} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" style={{ objectPosition: '50% 40%' }} />
          {!e.keyArt?.poster && <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/5 to-transparent" />}
          {badge && <div className="absolute left-2 top-2">{badge}</div>}
          <Saved id={e.id} />
          {!e.keyArt?.poster && <div className="absolute inset-x-3 bottom-3"><TitleTreatment e={e} size="sm" /></div>}
        </div>
        {e.illustrative && <div className="mt-1.5 truncate px-0.5 text-[10px] text-ink/70">{e.franchise} · concept</div>}
      </Link>
    );
  }

  if (variant === 'wide' && e.keyArt?.wide) {
    return (
      <Link to={href} className={base}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-surface sm:aspect-[16/9]">
          <Img src={e.keyArt.wide} alt={e.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-[1200ms] group-hover:scale-[1.03]" style={{ objectPosition: e.keyArt.widePos }} />
          {badge && <div className="absolute left-4 top-4">{badge}</div>}
          <Saved id={e.id} />
        </div>
        <div className="mt-2 px-0.5"><div className="truncate text-[13px] text-ink">{e.tagline}</div></div>
      </Link>
    );
  }

  if (variant === 'wide') {
    return (
      <Link to={href} className={base}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-surface sm:aspect-[16/9]">
          <Img src={e.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-[1200ms] group-hover:scale-[1.03]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
          {badge && <div className="absolute left-4 top-4">{badge}</div>}
          <Saved id={e.id} />
          <div className="absolute inset-x-5 bottom-5 sm:inset-x-6 sm:bottom-6">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-champagne">{e.category}</div>
            <TitleTreatment e={e} size="md" />
            <p className="mt-2 line-clamp-2 max-w-md text-[13px] leading-snug text-ivory/70">{e.tagline}</p>
          </div>
        </div>
      </Link>
    );
  }

  const aspect = variant === 'square' ? 'aspect-square' : variant === 'tile' ? 'aspect-[16/10]' : 'aspect-video';
  return (
    <Link to={href} className={base}>
      <div className={`relative ${aspect} overflow-hidden rounded-[14px] bg-surface`}>
        <Img src={variant !== 'square' && e.keyArt?.wide ? e.keyArt.wide : e.art} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" style={variant !== 'square' && e.keyArt?.wide ? { objectPosition: e.keyArt.widePos } : undefined} />
        {badge && <div className="absolute left-2 top-2">{badge}</div>}
        <Saved id={e.id} />
        {progress !== undefined && (
          <>
            <div className="absolute inset-0 grid place-items-center bg-black/15">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-black/45 backdrop-blur-md transition group-hover:scale-110"><Play size={15} className="ml-0.5 fill-ivory text-ivory" /></span>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/20"><div className="h-full bg-champagne" style={{ width: `${progress}%` }} /></div>
          </>
        )}
      </div>
      <div className="mt-2 px-0.5">
        <div className="truncate text-[14px] font-medium leading-tight text-ivory">{e.title}</div>
        <div className="mt-0.5 truncate text-[12px] text-ink">{label ?? (variant === 'square' ? e.category : metaLine(e))}</div>
      </div>
    </Link>
  );
}

export function Rail({ title, subtitle, children, action, to, className = '' }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode; to?: string; className?: string }) {
  return (
    <section className={`mt-9 sm:mt-11 ${className}`}>
      <div className="mb-3 flex items-end justify-between gap-4 px-5 sm:px-8 lg:px-14">
        <div className="min-w-0">
          {to ? (
            <Link to={to} className="group inline-flex items-center gap-1 text-[19px] font-semibold tracking-[-0.02em] sm:text-[21px]">{title}<ChevronRight size={18} className="text-ink transition group-hover:translate-x-0.5" /></Link>
          ) : (
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] sm:text-[21px]">{title}</h2>
          )}
          {subtitle && <p className="mt-0.5 truncate text-[12px] text-ink">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="no-scrollbar flex snap-x snap-mandatory items-start gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 sm:gap-4 sm:scroll-px-8 sm:px-8 lg:scroll-px-14 lg:px-14">
        {children}
      </div>
    </section>
  );
}

export function Pill({ children, tone = 'glass' }: { children: ReactNode; tone?: 'glass' | 'live' | 'light' | 'champagne' }) {
  const cls = tone === 'live' ? 'bg-[#ff453a] text-white' : tone === 'light' ? 'bg-ivory text-black' : tone === 'champagne' ? 'bg-champagne text-black' : 'bg-black/45 text-ivory/90 backdrop-blur-md';
  return <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-[3px] text-[10px] font-semibold uppercase tracking-[0.1em] ${cls}`}>{children}</span>;
}

export function LiveBadge({ label = 'Live' }: { label?: string }) {
  return <Pill tone="live"><span className="h-1.5 w-1.5 rounded-full bg-white live-dot" />{label}</Pill>;
}

export function CreatedBadge() {
  return <Pill tone="champagne"><Sparkles size={10} />For you</Pill>;
}

export function SimTag({ className = '' }: { className?: string }) {
  return <span className={`rounded-[5px] bg-white/[0.08] px-1.5 py-[2px] text-[9px] font-semibold uppercase tracking-[0.12em] text-ink ${className}`}>Simulated</span>;
}
