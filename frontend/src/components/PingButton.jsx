export default function PingButton({ busy, again, onPing }) {
  let label = again ? 'Ping again' : 'Ping the backend';
  if (busy) label = 'Ball in play…';
  return (
    <button type="button" className="ping-button" onClick={onPing} disabled={busy}>
      {label}
    </button>
  );
}
