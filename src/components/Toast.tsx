import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useStore } from '../state/store';

export function Toast() {
  const { toastMsg } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[90] flex justify-center lg:bottom-10" aria-live="polite">
      <AnimatePresence>
        {toastMsg && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}
            className="flex items-center gap-2 rounded-full glass-strong hairline px-4 py-2.5 text-[13px] font-medium shadow-2xl">
            <Check size={15} className="text-lumen" />{toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
