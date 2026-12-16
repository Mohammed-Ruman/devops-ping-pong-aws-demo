const STOPS = [
  ['CloudFront', 'Serves this page over HTTPS and passes the ping on.'],
  ['Load balancer', 'Picks a healthy server, taking turns.'],
  ['Spring Boot on EC2', 'Handles the ping in a Docker container.'],
  ['PostgreSQL on RDS', 'Adds one to the score, so it survives restarts.'],
];

export default function Route() {
  return (
    <section className="route" aria-labelledby="route-title">
      <h2 id="route-title">The path of a ping on AWS</h2>
      <ol>
        {STOPS.map(([name, text]) => (
          <li key={name}>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
