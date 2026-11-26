import { useSyncExternalStore } from 'react';
import { ambient } from './audio';

export function useAmbient() {
  useSyncExternalStore((cb) => ambient.subscribe(cb), () => `${ambient.current}|${ambient.volume}`);
  return ambient;
}
