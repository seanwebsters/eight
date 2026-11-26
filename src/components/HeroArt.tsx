import { Img } from './Img';
import type { Experience } from '../data/catalog';

/**
 * Hero artwork. Plain artwork fills the hero with a slow drift. Supplied key art
 * (title baked in) is framed above a reserved band so the interface never sits
 * on top of the baked title. A portrait version is used on phones when one exists.
 */
export function HeroArt({ e, reserve = 'bottom-[150px] lg:bottom-[168px]' }: { e: Experience; reserve?: string }) {
  const k = e.keyArt;
  if (!k?.wide && !k?.heroMobile) {
    return (
      <>
        <Img src={e.art} alt="" className="absolute inset-0 h-full w-full object-cover kenburns" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-black/75 via-black/20 to-transparent lg:block" />
      </>
    );
  }
  const mobileSrc = k.heroMobile ?? k.wide!;
  return (
    <>
      <div className={`absolute inset-x-0 top-0 ${reserve} overflow-hidden`}>
        <Img src={mobileSrc} alt={e.title} className="absolute inset-0 h-full w-full object-cover lg:hidden" style={{ objectPosition: k.heroMobile ? '50% 100%' : k.widePos }} />
        <Img src={k.wide ?? mobileSrc} alt={e.title} className="absolute inset-0 hidden h-full w-full object-cover lg:block" style={{ objectPosition: k.wide ? '30% 50%' : '50% 80%' }} />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
      </div>
    </>
  );
}
