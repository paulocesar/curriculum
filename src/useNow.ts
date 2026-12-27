import { useEffect, useState } from 'react';

const STEP = { minute: 60_000, second: 1_000 } as const;

/**
 * The clock, refreshed at the turn of every minute (or of every second, for a
 * clock that shows them), for what shows or depends on the time.
 */
export function useNow(every: keyof typeof STEP = 'minute') {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const step = STEP[every];
    let timer: ReturnType<typeof setTimeout>;
    // A timeout to the next turn each time, so the clock does not drift.
    const schedule = () => {
      timer = setTimeout(() => {
        setNow(new Date());
        schedule();
      }, step - (Date.now() % step));
    };
    schedule();
    return () => clearTimeout(timer);
  }, [every]);
  return now;
}
