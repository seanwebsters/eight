import type { Experience } from '../data/catalog';

/*
 * Title treatment: one calm, consistent voice for every experience.
 * Long titles split into a soft kicker ("A Night on") and the main line ("Pandora"),
 * set in SF Pro Display / Inter Tight: medium-semibold, gently tracked, sentence case.
 */

const KICKERS = ['A Night on', 'An Evening at', 'An Evening in', 'Journey Through', 'Learn Spanish in', 'Practise French in', 'Speak Italian in', 'Discover', 'Explore', 'Inside the', 'Whales of the', 'Sands of', 'Beyond the', 'Midnight in', 'Aurora over the'];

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

const MAIN: Record<TTSize, string> = {
  xs: 'text-[13px] font-semibold tracking-[-0.01em]',
  sm: 'text-[16px] font-semibold tracking-[-0.015em]',
  md: 'text-[24px] font-semibold tracking-[-0.025em]',
  lg: 'text-[32px] font-semibold tracking-[-0.03em] sm:text-[44px]',
  xl: 'text-[36px] font-semibold tracking-[-0.035em] sm:text-[54px] lg:text-[64px]',
};
const KICK: Record<TTSize, string> = { xs: 'text-[10px]', sm: 'text-[11px]', md: 'text-[13px]', lg: 'text-[14px] sm:text-[16px]', xl: 'text-[15px] sm:text-[18px]' };

export function TitleTreatment({ e, size = 'md', className = '', align = 'left' }: { e: Experience; size?: TTSize; className?: string; align?: 'left' | 'center' }) {
  const [kicker, main] = split(e);
  return (
    <div className={`${align === 'center' ? 'text-center' : ''} ${className}`} aria-label={e.title} role="heading" aria-level={size === 'xl' || size === 'lg' ? 1 : 3}>
      {kicker && <div aria-hidden className={`${KICK[size]} mb-0.5 font-normal text-ivory/70`}>{kicker}</div>}
      <div aria-hidden className={`font-display ${MAIN[size]} leading-[1.04] text-ivory text-balance [overflow-wrap:anywhere]`} style={{ textShadow: size === 'xl' || size === 'lg' ? '0 2px 24px rgba(3,5,12,0.35)' : undefined }}>
        {main}
      </div>
    </div>
  );
}
