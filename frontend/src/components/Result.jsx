function describe(phase, result, connection) {
  if (phase === 'serving') return { title: 'Ping sent', text: 'The request is on its way to the backend.' };
  if (phase === 'waiting') return { title: 'Waiting for the return', text: 'The backend has not answered yet.' };
  if (result?.ok) {
    return {
      tone: 'pong',
      title: `Pong in ${result.ms} ms`,
      text: `Returned by ${result.servedBy}, running version ${result.version}.`,
    };
  }
  if (result) return { tone: 'miss', title: 'No return', text: result.reason };
  return {
    loading: { title: 'Finding the backend…', text: 'Reading the current score.' },
    online: { title: 'Your serve', text: 'Send a ping and see which server returns it.' },
    offline: {
      tone: 'miss',
      title: 'The backend is not answering',
      text: 'Its servers may be paused. You can still try a ping.',
    },
  }[connection];
}

export default function Result({ phase, result, connection }) {
  const { tone = 'plain', title, text } = describe(phase, result, connection);
  return (
    <div className={`result result--${tone}`} role="status">
      <p className="result-title">{title}</p>
      <p className="result-text">{text}</p>
    </div>
  );
}
