import { useEffect, useRef, useState } from 'react';

/**
 * Counts down from the given number of seconds and calls onExpire once at zero.
 * Measures against the clock instead of counting ticks, because browsers slow
 * timers down in background tabs and that would hand out extra time.
 */
const useCountdown = (seconds: number, onExpire: () => void) => {
  const [startedAt] = useState(() => Date.now());
  const [remaining, setRemaining] = useState(seconds);

  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil(seconds - (Date.now() - startedAt) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(timer);
        expire.current();
      }
    }, 250);
    return () => clearInterval(timer);
  }, [seconds, startedAt]);

  /** Milliseconds used so far, never more than the time limit. */
  const timeTaken = () => Math.min(Date.now() - startedAt, seconds * 1000);

  return { remaining, timeTaken };
};

export default useCountdown;
