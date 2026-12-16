import shortId from '../shortId.js';

// The last few rallies, so it is easy to see the load balancer alternate between servers.
export default function Rallies({ rallies }) {
  return (
    <section className="rallies" aria-labelledby="rallies-title">
      <h2 id="rallies-title">Last rallies</h2>
      {rallies.length === 0 ? (
        <p className="rallies-empty">
          Ping a few times. When more than one server is running, you will see them take turns here.
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Server</th>
              <th scope="col">Version</th>
              <th scope="col" className="num">Time</th>
            </tr>
          </thead>
          <tbody>
            {rallies.map((rally) =>
              rally.ok ? (
                <tr key={rally.id}>
                  <td title={rally.servedBy}>{shortId(rally.servedBy)}</td>
                  <td>{rally.version}</td>
                  <td className="num">{rally.ms} ms</td>
                </tr>
              ) : (
                <tr key={rally.id} className="rally--miss">
                  <td colSpan="3">No return</td>
                </tr>
              )
            )}
          </tbody>
        </table>
      )}
    </section>
  );
}
