export default function PingButton({ busy, again, onPing }) {
  let label = again ? 'PING AGAIN' : 'PING!';
  if (busy) label = 'RALLY IN PROGRESS…';
  return (
    <div className="actions">
      <button type="button" className="ping-button" onClick={onPing} disabled={busy}>
        {label}
      </button>
    </div>
  );
}
