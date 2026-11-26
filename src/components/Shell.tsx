import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, House, Moon, Search, Sparkles, CircleUser, X } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Emblem, Wordmark } from './Logo';
import { useStore } from '../state/store';

// Kept for screens that announce their hero artwork; the widescreen layout no longer needs it.
const AmbientCtx = createContext<(src: string) => void>(() => {});
export const useSetAmbient = () => useContext(AmbientCtx);

export function DeviceIndicator({ compact = false }: { compact?: boolean }) {
  const { state } = useStore();
  return (
    <Link to="/device" aria-label={state.paired ? 'EIGHT One connected, 86% battery (simulated)' : 'EIGHT One not connected'}
      className="press flex h-9 items-center gap-1.5 rounded-full bg-white/[0.1] pl-2 pr-3 text-[12px] font-medium text-ivory/90 backdrop-blur-xl transition hover:bg-white/[0.16]">
      <Emblem size={16} />
      <span className={`h-1.5 w-1.5 rounded-full ${state.paired ? 'bg-[#30d158]' : 'bg-ink/60'}`} />
      {!compact && <span className="tabular-nums">{state.paired ? '86%' : 'Pair'}</span>}
    </Link>
  );
}

export function Avatar({ size = 34 }: { size?: number }) {
  const { state } = useStore();
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#dfe7fb] via-[#8193c9] to-[#27345c] font-semibold text-black" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {state.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

function useScrolled(threshold = 16) {
  const [s, set] = useState(false);
  useEffect(() => {
    const on = () => set(window.scrollY > threshold);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [threshold]);
  return s;
}

/** Mobile header: compact lockup, wearable status, avatar. Transparent over heroes, black on scroll. */
export function TopBar() {
  const scrolled = useScrolled();
  return (
    <header className={`fixed inset-x-0 top-0 z-40 pt-safe transition-[background-color,backdrop-filter] duration-500 lg:hidden ${scrolled ? 'bg-black/80 backdrop-blur-2xl' : 'bg-gradient-to-b from-black/60 to-transparent'}`}>
      <div className="mt-2 flex h-14 items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2" aria-label="EIGHT by Calm home">
          <Emblem size={22} />
          <Wordmark size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <DeviceIndicator compact />
          <Link to="/profile" aria-label="Profile" className="press"><Avatar size={32} /></Link>
        </div>
      </div>
    </header>
  );
}

const DESKTOP_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/live', label: 'Live' },
  { to: '/learn', label: 'Learn' },
  { to: '/create', label: 'Create' },
  { to: '/nights', label: 'My Nights' },
];

function DesktopNav() {
  const scrolled = useScrolled();
  const nav = useNavigate();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));
  useEffect(() => { if (pathname === '/explore') setQ(new URLSearchParams(search).get('q') ?? ''); }, [pathname, search]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 hidden transition-colors duration-500 lg:block ${scrolled ? 'bg-black/85 backdrop-blur-2xl' : 'bg-gradient-to-b from-black/80 via-black/30 to-transparent'}`}>
      <div className="flex h-[72px] items-center gap-10 px-14">
        <Link to="/" className="flex items-center gap-2.5" aria-label="EIGHT by Calm home">
          <Emblem size={26} />
          <Wordmark size="sm" />
        </Link>
        <nav className="flex items-center gap-1" aria-label="Primary">
          {DESKTOP_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={`relative rounded-full px-3.5 py-2 text-[14px] font-medium transition ${isActive(l.to) ? 'text-ivory' : 'text-ink hover:text-ivory'}`}>
              {isActive(l.to) && <motion.span layoutId="deskActive" className="absolute inset-0 rounded-full bg-white/[0.1]" transition={{ type: 'spring', damping: 32, stiffness: 420 }} />}
              <span className="relative">{l.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <AnimatePresence initial={false} mode="wait">
            {open ? (
              <motion.form key="f" initial={{ width: 40, opacity: 0 }} animate={{ width: 300, opacity: 1 }} exit={{ width: 40, opacity: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className="relative" onSubmit={(e) => { e.preventDefault(); nav(`/explore?q=${encodeURIComponent(q)}`); }}>
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink" />
                <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); if (pathname === '/explore') nav(`/explore?q=${encodeURIComponent(e.target.value)}`, { replace: true }); }}
                  onBlur={() => !q && setOpen(false)} placeholder="Worlds, films, places" aria-label="Search"
                  className="h-10 w-full rounded-full bg-white/[0.1] pl-10 pr-9 text-[14px] text-ivory outline-none placeholder:text-ink focus:bg-white/[0.14]" />
                <button type="button" aria-label="Close search" onClick={() => { setQ(''); setOpen(false); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink hover:text-ivory"><X size={15} /></button>
              </motion.form>
            ) : (
              <motion.button key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label="Search" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full text-ivory/85 transition hover:bg-white/10"><Search size={19} /></motion.button>
            )}
          </AnimatePresence>
          <DeviceIndicator />
          <Link to="/profile" aria-label="Profile" className="press"><Avatar size={36} /></Link>
        </div>
      </div>
    </header>
  );
}

const TABS = [
  { to: '/', label: 'Home', icon: House },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/create', label: 'Create', icon: Sparkles, center: true },
  { to: '/nights', label: 'My Nights', icon: Moon },
  { to: '/profile', label: 'Profile', icon: CircleUser },
];

function TabBar() {
  const { pathname } = useLocation();
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));
  return (
    <nav aria-label="Primary" className="fixed inset-x-3 z-50 lg:hidden" style={{ bottom: 'calc(env(safe-area-inset-bottom) + 10px)' }}>
      <div className="mx-auto flex h-[64px] max-w-md items-center justify-around rounded-[32px] bg-[#0E1424]/80 px-1.5 shadow-[0_12px_40px_rgba(3,5,12,0.6)] ring-[0.5px] ring-white/10 backdrop-blur-2xl backdrop-saturate-150">
        {TABS.map(({ to, label, icon: Icon, center }) => {
          const active = isActive(to);
          if (center) {
            return (
              <NavLink key={to} to={to} aria-label={label} aria-current={active ? 'page' : undefined} className="press relative -mt-1 grid h-12 w-12 place-items-center rounded-full bg-champagne text-black shadow-[0_6px_20px_rgba(217,226,248,0.25)]">
                <Icon size={21} strokeWidth={2} />
              </NavLink>
            );
          }
          return (
            <NavLink key={to} to={to} aria-label={label} aria-current={active ? 'page' : undefined} className="press relative flex h-full w-16 flex-col items-center justify-center gap-[3px]">
              <Icon size={22} strokeWidth={active ? 2.1 : 1.7} className={`transition-colors ${active ? 'text-ivory' : 'text-ink/80'}`} />
              <span className={`text-[10px] font-medium transition-colors ${active ? 'text-ivory' : 'text-ink/80'}`}>{label}</span>
              {active && <motion.span layoutId="tabDot" className="absolute bottom-1.5 h-1 w-1 rounded-full bg-champagne" transition={{ type: 'spring', damping: 30, stiffness: 500 }} />}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-black">
      <DesktopNav />
      <main className="pb-32 lg:pb-20">{children}</main>
      <TabBar />
    </div>
  );
}
