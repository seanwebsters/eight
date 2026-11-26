import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, ChevronLeft, ChevronRight, Compass, Crown, GraduationCap, House, Mic, Moon, Play, Radio, Search, Sparkles, CircleUser } from 'lucide-react';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Emblem, Wordmark } from './Logo';
import { Img } from './Img';
import { useStore } from '../state/store';
import { EXPERIENCES } from '../data/catalog';
import { ART } from '../data/art';

const TABS = [
  { to: '/', label: 'Home', icon: House },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/create', label: 'Create', icon: Sparkles },
  { to: '/nights', label: 'My Nights', icon: Moon },
  { to: '/profile', label: 'Profile', icon: CircleUser },
];

const RAIL = [
  { to: '/', label: 'Home', icon: House },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/live', label: 'EIGHT Live', icon: Radio },
  { to: '/learn', label: 'EIGHT Learn', icon: GraduationCap },
  { to: '/create', label: 'Create', icon: Sparkles },
  { to: '/nights', label: 'My Nights', icon: Moon },
];

const TRAILERS = ['library-of-dreams', 'last-lighthouse', 'dune'].map((id) => EXPERIENCES.find((e) => e.id === id)!);

// Ambient backdrop behind the floating window, set by whichever hero is on screen.
const AmbientCtx = createContext<(src: string) => void>(() => {});
export const useSetAmbient = () => useContext(AmbientCtx);

export function DeviceIndicator() {
  const { state } = useStore();
  return (
    <Link to="/device" aria-label={state.paired ? 'EIGHT One connected (simulated)' : 'EIGHT One not connected'}
      className="flex h-10 items-center gap-2 rounded-full glass hairline pl-2.5 pr-3.5 text-xs font-medium text-white/85 transition hover:bg-white/10">
      <span className="relative grid h-6 w-6 place-items-center">
        <Emblem size={18} glow={state.paired} />
        <span className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-2 ring-night-900 ${state.paired ? 'bg-emerald-300' : 'bg-white/30'}`} />
      </span>
      <span className="hidden xs:inline">{state.paired ? '86%' : 'Pair'}</span>
    </Link>
  );
}

export function Avatar({ size = 36 }: { size?: number }) {
  const { state } = useStore();
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a898ff] via-[#5b4bb8] to-[#1d1a4a] text-[13px] font-semibold ring-1 ring-white/25" style={{ width: size, height: size }}>
      {state.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** Mobile header: fixed, transparent over heroes, frosted on scroll. */
export function TopBar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`fixed left-0 right-0 top-0 z-40 pt-safe transition-colors duration-500 lg:hidden ${scrolled ? 'glass-strong shadow-[0_1px_0_rgba(255,255,255,0.06)]' : 'bg-gradient-to-b from-night-950/70 to-transparent'}`}>
      <div className="mt-2 flex h-[60px] items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="EIGHT by Calm home">
          <Emblem size={26} glow />
          <Wordmark size="sm" />
        </Link>
        <div className="flex items-center gap-2.5">
          <DeviceIndicator />
          <Link to="/profile" aria-label="Profile"><Avatar /></Link>
        </div>
      </div>
    </header>
  );
}

/** Desktop header: sits inside the floating window. */
function DesktopHeader() {
  const nav = useNavigate();
  const { state } = useStore();
  const { pathname, search } = useLocation();
  const [q, setQ] = useState('');
  useEffect(() => { if (pathname !== '/explore') setQ(''); else setQ(new URLSearchParams(search).get('q') ?? ''); }, [pathname, search]);
  const tier = { none: 'Free preview', standard: 'Standard', premium: 'Premium', ultimate: 'Ultimate' }[state.tier];
  return (
    <div className="sticky top-6 z-40 hidden h-[76px] items-center gap-4 rounded-tr-[36px] bg-gradient-to-b from-[#0b0d20] via-[#0b0d20]/85 to-transparent px-8 lg:flex">
      <div className="flex items-center gap-1 text-white/50">
        <button aria-label="Back" onClick={() => nav(-1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 hover:text-white"><ChevronLeft size={20} /></button>
        <button aria-label="Forward" onClick={() => nav(1)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 hover:text-white"><ChevronRight size={20} /></button>
      </div>
      <form className="relative w-[min(420px,40%)]" onSubmit={(e) => { e.preventDefault(); nav(`/explore?q=${encodeURIComponent(q)}`); }}>
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/45" />
        <input value={q} onChange={(e) => { setQ(e.target.value); if (pathname === '/explore') nav(`/explore?q=${encodeURIComponent(e.target.value)}`, { replace: true }); }}
          placeholder="Search worlds, films, places…" aria-label="Search"
          className="h-11 w-full rounded-full bg-white/[0.07] pl-11 pr-11 text-[14px] text-white placeholder:text-white/40 outline-none hairline transition focus:bg-white/[0.1] focus:ring-1 focus:ring-lumen/50" />
        <Mic size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35" />
      </form>
      <div className="ml-auto flex items-center gap-3">
        <DeviceIndicator />
        <Link to="/profile" className="flex h-12 items-center gap-3 rounded-full bg-white/[0.07] py-1 pl-1.5 pr-5 hairline transition hover:bg-white/[0.11]">
          <Avatar size={38} />
          <span className="leading-tight"><span className="block text-[14px] font-medium">{state.name}</span><span className="block text-[11px] text-white/45">EIGHT {tier}</span></span>
        </Link>
      </div>
    </div>
  );
}

function SideLink({ to, label, icon: Icon, active }: { to: string; label: string; icon: typeof House; active: boolean }) {
  return (
    <NavLink to={to} className={`group flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] transition ${active ? 'text-white' : 'text-white/55 hover:text-white'}`}>
      <span className={`grid h-6 w-6 place-items-center rounded-full transition ${active ? 'bg-lumen text-night-950' : ''}`}><Icon size={15} strokeWidth={active ? 2.4 : 1.8} /></span>
      {label}
    </NavLink>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const [ambient, setAmbient] = useState<string>(ART.pandora);
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));

  return (
    <AmbientCtx.Provider value={setAmbient}>
      <div className="min-h-[100dvh]">
        {/* Desktop ambient room behind the floating window */}
        <div className="fixed inset-0 -z-10 hidden overflow-hidden bg-night-950 lg:block" aria-hidden>
          <AnimatePresence>
            <motion.img key={ambient} src={ambient} alt="" initial={{ opacity: 0 }} animate={{ opacity: 0.55 }} exit={{ opacity: 0 }} transition={{ duration: 1.6 }}
              className="absolute inset-0 h-full w-full scale-125 object-cover blur-[90px] saturate-150" />
          </AnimatePresence>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent,rgba(4,5,13,0.85))]" />
        </div>

        {/* Desktop floating icon rail */}
        <nav aria-label="Quick navigation" className="fixed left-5 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-1.5 rounded-full glass-strong p-1.5 shadow-2xl shadow-black/50 hairline lg:flex">
          {RAIL.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <NavLink key={to} to={to} aria-label={label} title={label} className={`relative grid h-11 w-11 place-items-center rounded-full transition ${active ? 'text-night-950' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
                {active && <motion.span layoutId="railActive" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', damping: 30, stiffness: 400 }} />}
                <Icon size={19} className="relative" strokeWidth={active ? 2.2 : 1.7} />
              </NavLink>
            );
          })}
          <span className="mx-auto my-1 h-px w-6 bg-white/10" />
          <NavLink to="/device" aria-label="EIGHT One" title="EIGHT One" className={`relative grid h-11 w-11 place-items-center rounded-full transition ${isActive('/device') ? 'bg-white' : 'hover:bg-white/10'}`}>
            <Emblem size={20} stroke={4} className={isActive('/device') ? 'brightness-0' : ''} />
          </NavLink>
        </nav>

        <div className="lg:py-6 lg:pl-[92px] lg:pr-6">
          <div className="lg:flex lg:min-h-[calc(100vh-48px)] lg:rounded-[36px] lg:border lg:border-white/[0.09] lg:bg-[#0b0d20]/75 lg:shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] lg:backdrop-blur-3xl">
            {/* Desktop sidebar */}
            <aside className="sticky top-6 hidden h-[calc(100vh-48px)] w-[272px] shrink-0 flex-col overflow-y-auto no-scrollbar border-r border-white/[0.06] px-5 py-7 lg:flex">
              <Link to="/" className="mb-9 flex items-center gap-3 px-2" aria-label="EIGHT by Calm home">
                <Emblem size={28} glow />
                <Wordmark size="md" />
              </Link>
              <nav className="space-y-0.5">
                <SideLink to="/" label="Browse" icon={House} active={pathname === '/'} />
                <SideLink to="/explore?filter=Saved" label="Saved" icon={Bookmark} active={pathname === '/explore' && search.includes('Saved')} />
                <SideLink to="/live" label="Live tonight" icon={Radio} active={isActive('/live')} />
                <SideLink to="/membership" label="Membership" icon={Crown} active={isActive('/membership')} />
              </nav>

              <div className="mb-3 mt-9 px-3 text-[17px] font-medium">New trailers</div>
              <div className="space-y-3">
                {TRAILERS.map((t) => (
                  <Link key={t.id} to={`/experience/${t.id}?trailer=1`} className="group relative block aspect-[16/10] overflow-hidden rounded-2xl hairline">
                    <Img src={t.art} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-medium">{t.title}</span>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/25 backdrop-blur-md transition group-hover:bg-white group-hover:text-night-950"><Play size={11} className="ml-0.5 fill-current" /></span>
                    </div>
                  </Link>
                ))}
              </div>
              <p className="mt-auto px-3 pt-8 text-[11px] leading-relaxed text-white/35">A speculative concept. All neuroscience, device and dream features are simulated.</p>
            </aside>

            <div className="min-w-0 flex-1 lg:pb-10">
              <DesktopHeader />
              <main className="pb-28 lg:pb-0">{children}</main>
            </div>
          </div>
        </div>

        {/* Mobile tab bar */}
        <nav className="fixed inset-x-0 bottom-0 z-50 glass-strong border-t border-white/[0.06] pb-safe lg:hidden" aria-label="Primary">
          <div className="mx-auto flex max-w-xl items-stretch justify-around px-2 pt-2 pb-2">
            {TABS.map((t) => {
              const active = isActive(t.to);
              const Icon = t.icon;
              return (
                <NavLink key={t.to} to={t.to} className="relative flex w-16 flex-col items-center gap-1 py-1" aria-current={active ? 'page' : undefined}>
                  {active && <motion.span layoutId="tabglow" className="absolute -top-2 h-[2px] w-6 rounded-full bg-white" />}
                  <Icon size={22} strokeWidth={active ? 2 : 1.6} className={active ? 'text-white' : 'text-white/45'} />
                  <span className={`text-[10px] font-medium ${active ? 'text-white' : 'text-white/45'}`}>{t.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
    </AmbientCtx.Provider>
  );
}
