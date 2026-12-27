import { useEffect, useState } from 'react';

const MINUTE = 60_000;

/** The clock, refreshed at the turn of every minute, for what shows or depends on the time. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // A timeout to the next turn each time, so the clock does not drift.
    const schedule = () => {
      timer = setTimeout(() => {
        setNow(new Date());
        schedule();
      }, MINUTE - (Date.now() % MINUTE));
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);
  return now;
}
