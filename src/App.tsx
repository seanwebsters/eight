import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Shell, TopBar } from './components/Shell';
import { ConceptBadge } from './components/Presenter';
import { Toast } from './components/Toast';
import { useStore } from './state/store';
import Onboarding from './screens/Onboarding';
import Home from './screens/Home';
import Explore from './screens/Explore';
import Detail from './screens/Detail';
import Live from './screens/Live';
import Learn, { LearnSubject } from './screens/Learn';
import Create from './screens/Create';
import Nights from './screens/Nights';
import Profile from './screens/Profile';
import Device, { DeviceShop } from './screens/Device';
import Membership from './screens/Membership';
import Tonight from './screens/Tonight';
import Bedtime from './screens/Bedtime';
import Morning from './screens/Morning';

function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
      {children}
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();
  const { state } = useStore();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  const immersive = ['/welcome', '/night'].includes(location.pathname) || location.pathname.startsWith('/tonight/');
  if (!state.onboarded && location.pathname !== '/welcome') return <Navigate to="/welcome" replace />;

  const routes = (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/welcome" element={<Onboarding />} />
        <Route path="/night" element={<Bedtime />} />
        <Route path="/tonight/:id" element={<Tonight />} />
        <Route path="/" element={<Page><Home /></Page>} />
        <Route path="/explore" element={<Page><Explore /></Page>} />
        <Route path="/experience/:id" element={<Page><Detail /></Page>} />
        <Route path="/live" element={<Page><Live /></Page>} />
        <Route path="/learn" element={<Page><Learn /></Page>} />
        <Route path="/learn/:id" element={<Page><LearnSubject /></Page>} />
        <Route path="/create" element={<Page><Create /></Page>} />
        <Route path="/nights" element={<Page><Nights /></Page>} />
        <Route path="/profile" element={<Page><Profile /></Page>} />
        <Route path="/device" element={<Page><Device /></Page>} />
        <Route path="/device/shop" element={<Page><DeviceShop /></Page>} />
        <Route path="/membership" element={<Page><Membership /></Page>} />
        <Route path="/morning" element={<Page><Morning /></Page>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );

  return (
    <>
      {immersive ? routes : (
        <Shell>
          <TopBar />
          {routes}
        </Shell>
      )}
      <ConceptBadge />
      <Toast />
    </>
  );
}
