import useCountUp from '../useCountUp.js';

// One player's half of the table: the running total and who is playing.
export default function Half({ side, total, label, player, detail, title }) {
  const shown = useCountUp(total);
  return (
    <div className={`half half--${side}`}>
      <p className="half-score">
        <span className="half-total">{shown == null ? '–' : shown.toLocaleString('en-US')}</span>
        <span className="half-label">{label}</span>
      </p>
      <p className="half-player">
        <strong>{player}</strong>
        <span title={title}>{detail}</span>
      </p>
    </div>
  );
}
