// Side view of a table: the browser's paddle on the left, the backend's on the right.
// The ball track moves sideways; the ball inside it draws the arc and the bounce.
export default function Court({ phase, onTravelEnd }) {
  const handleAnimationEnd = (event) => {
    // Only the sideways travel ends a step; the arc and shadow animations bubble up too.
    if (event.target === event.currentTarget) onTravelEnd();
  };

  return (
    <section className="court" aria-label="Ping pong table">
      <span className="court-label court-label--left">
        BROWSER <small>React</small>
      </span>
      <span className="court-label court-label--right">
        BACKEND <small>Spring Boot</small>
      </span>

      <div className={`paddle paddle--left ${phase === 'serving' ? 'paddle--hit' : ''}`} />
      <div className={`paddle paddle--right ${phase === 'returning' ? 'paddle--hit' : ''}`} />

      {phase === 'serving' && <span className="hit-text hit-text--left">PING!</span>}
      {phase === 'returning' && <span className="hit-text hit-text--right">PONG!</span>}

      <div className="table">
        <div className="net" />
      </div>

      <div className={`ball-track ball-track--${phase}`} onAnimationEnd={handleAnimationEnd}>
        <div className="ball-shadow" />
        <div className="ball" />
      </div>
    </section>
  );
}
