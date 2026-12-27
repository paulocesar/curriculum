import { useState } from 'react';
import { loadTimeZone, saveTimeZone } from './timeZone.ts';

/**
 * The time zone of the page: the browser's until one is chosen, which is
 * remembered (see timeZone.ts). Returns the zone, whether it was chosen, and
 * the function to choose one.
 */
export function useTimeZone() {
  const [zone, setZone] = useState(() => loadTimeZone());
  const choose = (timeZone: string) => {
    saveTimeZone(timeZone);
    setZone(loadTimeZone());
  };
  return [zone.timeZone, zone.chosen, choose] as const;
}
