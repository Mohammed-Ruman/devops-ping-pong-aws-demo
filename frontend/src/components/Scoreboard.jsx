import { useEffect, useRef, useState } from 'react';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Counts from the number on screen to the new one.
function useCountUp(target, duration = 500) {
  const [display, setDisplay] = useState(target);
  const shown = useRef(target);

  useEffect(() => {
    const from = shown.current;
    if (target == null || from == null || from === target || reducedMotion()) {
      shown.current = target;
      setDisplay(target);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(from + (target - from) * eased);
      shown.current = value;
      setDisplay(value);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return display;
}

function Score({ label, value }) {
  const display = useCountUp(value);
  return (
    <div className="score">
      <span key={value} className="score-value">
        {display == null ? '—' : display.toLocaleString('en-US')}
      </span>
      <span className="score-label">{label}</span>
    </div>
  );
}

export default function Scoreboard({ stats }) {
  return (
    <section className="scoreboard" aria-live="polite">
      <Score label="Total Pings" value={stats?.totalPings} />
      <Score label="Total Pongs" value={stats?.totalPongs} />
    </section>
  );
}
