import { useCallback, useEffect, useRef, useState } from 'react';
import { getStats, ping } from './api.js';
import Court from './components/Court.jsx';
import Scoreboard from './components/Scoreboard.jsx';
import ResultBanner from './components/ResultBanner.jsx';
import PingButton from './components/PingButton.jsx';

// A rally: idle -> serving (ball out, request sent) -> [waiting] -> returning | missed -> idle.
// The ball only comes back once BOTH the outbound animation and the response are done,
// so a fast backend still looks like a rally and a slow one leaves the ball waiting.
export default function App() {
  const [phase, setPhase] = useState('idle');
  const [stats, setStats] = useState(null);
  const [result, setResult] = useState(null);
  const [connection, setConnection] = useState('loading'); // loading | online | offline
  const [hasPonged, setHasPonged] = useState(false);
  const rally = useRef({ outboundDone: false, outcome: null });

  useEffect(() => {
    getStats()
      .then(({ data }) => {
        setStats({ totalPings: data.totalPings, totalPongs: data.totalPongs });
        setConnection('online');
      })
      .catch(() => setConnection('offline'));
  }, []);

  const finishRally = useCallback(() => {
    const { outboundDone, outcome } = rally.current;
    if (!outboundDone || !outcome) return;
    if (outcome.ok) {
      const { data, ms } = outcome;
      setStats({ totalPings: data.totalPings, totalPongs: data.totalPongs });
      setResult({ kind: 'pong', servedBy: data.servedBy, version: data.version, ms });
      setConnection('online');
      setHasPonged(true);
      setPhase('returning');
    } else {
      setResult({ kind: 'miss', reason: outcome.reason });
      setPhase('missed');
    }
  }, []);

  const handlePing = () => {
    if (phase !== 'idle') return;
    rally.current = { outboundDone: false, outcome: null };
    setResult(null);
    setPhase('serving');
    ping()
      .then(
        (response) => ({ ok: true, ...response }),
        (error) => ({ ok: false, reason: error.message })
      )
      .then((outcome) => {
        rally.current.outcome = outcome;
        finishRally();
      });
  };

  const handleTravelEnd = () => {
    if (phase === 'serving') {
      rally.current.outboundDone = true;
      if (!rally.current.outcome) setPhase('waiting');
      finishRally();
    } else if (phase === 'returning' || phase === 'missed') {
      setPhase('idle');
    }
  };

  const busy = phase !== 'idle';

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">AWS deployment demo</p>
        <h1>
          PING <span className="hero-arrow">↔</span> PONG
        </h1>
        <p className="subtitle">A little demo. A complete cloud deployment.</p>
      </header>

      <main>
        <Scoreboard stats={stats} />
        <Court phase={phase} onTravelEnd={handleTravelEnd} />
        <ResultBanner phase={phase} result={result} connection={connection} />
        <PingButton busy={busy} again={hasPonged} onPing={handlePing} />
      </main>

      <footer className="stack">
        {['React', 'Spring Boot', 'PostgreSQL', 'Docker', 'AWS'].map((tech) => (
          <span key={tech} className="stack-pill">
            {tech}
          </span>
        ))}
      </footer>
    </div>
  );
}
