import type { Experience } from '../data/catalog';

/*
 * Individual title treatments — the typographic equivalent of a film's logo.
 * Each experience maps to a style family; long titles split into a small
 * kicker ("A Night on") and a main line ("Pandora").
 */

type Family = 'wide' | 'extended' | 'cinzel' | 'condensed' | 'serif' | 'sans';

const FAMILY: Record<string, Family> = {
  pandora: 'wide', interstellar: 'wide', earthrise: 'wide', 'aurora-fjord': 'wide', 'cloud-whales': 'wide',
  dune: 'extended', starwars: 'extended', 'neo-city': 'extended', 'live-f1': 'extended',
  hogwarts: 'cinzel', middleearth: 'cinzel', 'forgotten-kingdom': 'cinzel', 'learn-history': 'cinzel',
  jurassic: 'condensed', 'live-ucl': 'condensed', 'live-wimbledon': 'condensed', 'live-nba': 'condensed', 'live-worldcup': 'condensed', 'live-concert': 'condensed', 'live-gala': 'condensed',
  'last-lighthouse': 'serif', 'library-of-dreams': 'serif', 'midnight-kyoto': 'serif', 'infinite-ocean': 'serif', 'city-above-clouds': 'serif',
  'moon-lagoon': 'serif', 'paris-rain': 'serif', 'venice-blue': 'serif', 'amalfi-dusk': 'serif', 'snow-cabin': 'serif', 'zen-garden': 'serif', 'ice-cave': 'wide', savanna: 'wide',
};

const KICKERS = ['A Night on', 'An Evening at', 'An Evening in', 'Journey Through', 'Learn Spanish in', 'Practise French in', 'Discover', 'Explore', 'Inside the', 'Whales of the', 'Sands of', 'Beyond the', 'A Galaxy', 'Midnight in', 'Aurora over the', 'Savanna'];

function split(e: Experience): [string | null, string] {
  if (e.title.includes(':')) {
    const [a, b] = e.title.split(':');
    return [a.trim(), b.trim()];
  }
  for (const k of KICKERS) {
    if (e.title.startsWith(k + ' ') && e.title.length > k.length + 3) return [k, e.title.slice(k.length + 1)];
  }
  return [null, e.title];
}

export type TTSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const MAIN: Record<Family, Record<TTSize, string>> = {
  wide: { xs: 'text-[12px]', sm: 'text-[19px]', md: 'text-[28px]', lg: 'text-[40px] sm:text-[56px]', xl: 'text-[44px] sm:text-[72px] lg:text-[88px]' },
  extended: { xs: 'text-[10px]', sm: 'text-[15px]', md: 'text-[22px]', lg: 'text-[28px] sm:text-[42px]', xl: 'text-[30px] sm:text-[52px] lg:text-[64px]' },
  cinzel: { xs: 'text-[13px]', sm: 'text-[19px]', md: 'text-[28px]', lg: 'text-[38px] sm:text-[54px]', xl: 'text-[42px] sm:text-[68px] lg:text-[80px]' },
  condensed: { xs: 'text-[18px]', sm: 'text-[26px]', md: 'text-[38px]', lg: 'text-[54px] sm:text-[76px]', xl: 'text-[60px] sm:text-[96px] lg:text-[112px]' },
  serif: { xs: 'text-[16px]', sm: 'text-[22px]', md: 'text-[32px]', lg: 'text-[42px] sm:text-[58px]', xl: 'text-[46px] sm:text-[72px] lg:text-[88px]' },
  sans: { xs: 'text-[15px]', sm: 'text-[18px]', md: 'text-[26px]', lg: 'text-[34px] sm:text-[48px]', xl: 'text-[38px] sm:text-[60px] lg:text-[72px]' },
};

const STYLE: Record<Family, string> = {
  wide: 'font-brand font-light uppercase tracking-[0.22em] leading-[1.05]',
  extended: 'font-syncopate font-bold uppercase tracking-[0.08em] leading-[1.1]',
  cinzel: 'font-cinzel font-semibold tracking-[0.02em] leading-[1.02]',
  condensed: 'font-bebas uppercase tracking-[0.03em] leading-[0.9]',
  serif: 'font-cormorant font-semibold tracking-[-0.01em] leading-[0.98]',
  sans: 'font-display leading-[1.02]',
};

const KICK: Record<TTSize, string> = { xs: 'text-[8px]', sm: 'text-[9px]', md: 'text-[10px]', lg: 'text-[11px] sm:text-[12px]', xl: 'text-[11px] sm:text-[13px]' };

export function familyOf(e: Experience): Family {
  if (FAMILY[e.id]) return FAMILY[e.id];
  if (e.kind === 'live') return 'condensed';
  if (e.kind === 'created') return 'serif';
  if (e.kind === 'learn') return 'serif';
  return 'sans';
}

export function TitleTreatment({ e, size = 'md', className = '', align = 'left' }: { e: Experience; size?: TTSize; className?: string; align?: 'left' | 'center' }) {
  const fam = familyOf(e);
  const [kicker, main] = split(e);
  return (
    <div className={`${align === 'center' ? 'text-center' : ''} ${className}`} aria-label={e.title} role="heading" aria-level={size === 'xl' || size === 'lg' ? 1 : 3}>
      {kicker && (
        <div aria-hidden className={`${KICK[size]} mb-[0.45em] font-medium uppercase tracking-[0.32em] text-ivory/75 ${size === 'xs' || size === 'sm' ? 'mb-1' : ''}`}>{kicker}</div>
      )}
      <div aria-hidden className={`${STYLE[fam]} ${MAIN[fam][size]} text-ivory text-balance [overflow-wrap:anywhere]`} style={{ textShadow: size === 'xl' || size === 'lg' ? '0 2px 30px rgba(0,0,0,0.35)' : undefined }}>
        {main}
      </div>
    </div>
  );
}
