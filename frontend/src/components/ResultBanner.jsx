function shortId(id) {
  return id && id.length > 14 ? `${id.slice(0, 12)}…` : id;
}

export default function ResultBanner({ phase, result, connection }) {
  if (phase === 'serving' || phase === 'waiting') {
    return (
      <section className="banner banner--pending" aria-live="polite">
        <p className="banner-title">PING SENT…</p>
        <p className="banner-text">
          {phase === 'waiting' ? 'Waiting for the backend to hit it back' : 'Request on its way to the backend'}
        </p>
      </section>
    );
  }

  if (result?.kind === 'pong') {
    return (
      <section className="banner banner--pong" aria-live="polite">
        <p className="banner-title">PONG RECEIVED!</p>
        <p className="banner-text">Backend successfully responded</p>
        <ul className="chips">
          <li title={result.servedBy}>
            served by <strong>{shortId(result.servedBy)}</strong>
          </li>
          <li>
            version <strong>{result.version}</strong>
          </li>
          <li>
            <strong>{result.ms} ms</strong>
          </li>
        </ul>
      </section>
    );
  }

  if (result?.kind === 'miss') {
    return (
      <section className="banner banner--miss" aria-live="polite">
        <p className="banner-title">MISSED!</p>
        <p className="banner-text">{result.reason}</p>
      </section>
    );
  }

  const idleText = {
    loading: 'Connecting to the backend…',
    online: 'Press PING! to send a request to the backend.',
    offline: 'The backend is not answering yet. Press PING! to try anyway.',
  }[connection];

  return (
    <section className="banner" aria-live="polite">
      <p className="banner-text">{idleText}</p>
    </section>
  );
}
