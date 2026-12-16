import { useCallback, useEffect, useRef, useState } from 'react';
import { getStats, ping } from './api.js';
import Court from './components/Court.jsx';
import PingButton from './components/PingButton.jsx';
import Rallies from './components/Rallies.jsx';
import Result from './components/Result.jsx';
import Route from './components/Route.jsx';

const RALLIES_SHOWN = 5;

// A rally: idle -> serving (ball out, request sent) -> [waiting] -> returning | missed -> idle.
// The ball only comes back once BOTH the outbound animation and the response are done,
// so a fast backend still looks like a rally and a slow one leaves the ball waiting.
export default function App() {
  const [phase, setPhase] = useState('idle');
  const [stats, setStats] = useState(null);
  const [result, setResult] = useState(null);
  const [connection, setConnection] = useState('loading'); // loading | online | offline
  const [rallies, setRallies] = useState([]);
  const rallyCount = useRef(0);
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
    let entry;
    if (outcome.ok) {
      const { data, ms } = outcome;
      entry = { ok: true, servedBy: data.servedBy, version: data.version, ms };
      setStats({ totalPings: data.totalPings, totalPongs: data.totalPongs });
      setConnection('online');
      setPhase('returning');
    } else {
      entry = { ok: false, reason: outcome.reason };
      setPhase('missed');
    }
    rallyCount.current += 1;
    entry.id = rallyCount.current;
    setResult(entry);
    setRallies((previous) => [entry, ...previous].slice(0, RALLIES_SHOWN));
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

  const server = rallies.find((rally) => rally.ok)?.servedBy;

  return (
    <div className="page">
      <header className="top">
        <p className="wordmark">Ping Pong</p>
        <nav aria-label="Project links">
          <a href="/api/swagger-ui.html">API docs</a>
          <a href="https://github.com/Mohammed-Ruman/devops-ping-pong-aws-demo">Source code</a>
        </nav>
      </header>

      <main>
        <h1>Send a ping. See which server returns it.</h1>
        <Court phase={phase} stats={stats} server={server} onTravelEnd={handleTravelEnd} />
        <div className="below">
          <div className="serve">
            <PingButton busy={phase !== 'idle'} again={rallies.length > 0} onPing={handlePing} />
            <Result phase={phase} result={result} connection={connection} />
          </div>
          <Rallies rallies={rallies} />
        </div>
        <Route />
      </main>
    </div>
  );
}
