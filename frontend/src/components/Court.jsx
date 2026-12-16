import Half from './Half.jsx';
import shortId from '../shortId.js';

function Paddle({ side, hit }) {
  return (
    <svg className={`paddle paddle--${side} ${hit ? 'paddle--hit' : ''}`} viewBox="0 0 64 104" aria-hidden="true">
      <rect className="paddle-handle" x="25" y="62" width="14" height="40" rx="4" />
      <path className="paddle-rubber" d="M32 2C14 2 4 16 4 33c0 16 10 27 18 33h20c8-6 18-17 18-33C60 16 50 2 32 2Z" />
    </svg>
  );
}

// The table from above. The track carries the ball from end to end; the ball inside it
// grows and shrinks to show its height, with one bounce on the far half.
export default function Court({ phase, stats, server, onTravelEnd }) {
  const handleAnimationEnd = (event) => {
    // Only the end-to-end travel ends a step; the ball's own animations bubble up too.
    if (event.target === event.currentTarget) onTravelEnd();
  };

  return (
    <section className="court" aria-label="Score">
      <div className="table">
        <Half side="browser" total={stats?.totalPings} label="pings sent" player="Browser" detail="React page" />
        <Half
          side="backend"
          total={stats?.totalPongs}
          label="pongs returned"
          player="Backend"
          detail={server ? shortId(server) : 'Spring Boot API'}
          title={server}
        />
        <div className="net" />
      </div>

      <Paddle side="browser" hit={phase === 'serving'} />
      <Paddle side="backend" hit={phase === 'returning'} />

      <div className={`track track--${phase}`} onAnimationEnd={handleAnimationEnd} aria-hidden="true">
        <div className="ball-spot">
          <div className="ball-shadow" />
          <div className="ball" />
        </div>
      </div>
    </section>
  );
}
