# PING ↔ PONG — AWS Deployment Demo

A little demo. A complete cloud deployment.

Click **PING!** and the ball flies to the backend. A Spring Boot API increments a counter in PostgreSQL and hits back a **PONG**, showing which server answered, its version and the round-trip time. The application is deliberately tiny; the point is deploying it the way a production service is deployed.

## Architecture (target on AWS)

```
Browser ──► CloudFront ──┬── /*      ──► S3 (React bundle)
                         └── /api/*  ──► Application Load Balancer
                                              │
                                   Auto Scaling Group (2 × EC2, Docker)
                                     Spring Boot      Spring Boot
                                              │
                                   RDS PostgreSQL (private subnets)
```

Locally, `docker compose` reproduces the same shape: Nginx stands in for CloudFront and the ALB, in front of two backend containers and PostgreSQL.

| Part | Technology |
|---|---|
| Frontend | React 18 + Vite, CSS animations |
| Backend | Java 21, Spring Boot 3.3, JDBC, Flyway, Actuator |
| Database | PostgreSQL 16 (RDS on AWS) |
| Packaging | Docker multi-stage images, Docker Compose |
| Image registry | Docker Hub |
| AWS | EC2 + Auto Scaling, ALB, RDS, S3, CloudFront, CloudWatch |

## API

| Method | Path | Returns |
|---|---|---|
| `POST` | `/api/ping` | `{ message: "PONG", totalPings, totalPongs, servedBy, version, serverTime }` |
| `GET` | `/api/stats` | same, without `message` |
| `GET` | `/api/swagger-ui.html` | Swagger page: every endpoint, with *Try it out* |
| `GET` | `/api/docs` | the same as OpenAPI JSON |
| `GET` | `/actuator/health` | `UP` / `DOWN` (includes the database), used by Docker and the ALB |

A new controller method appears in Swagger by itself; there is no list to maintain. `SWAGGER_ENABLED=false` switches both pages off.

Errors are JSON: `503 { "error": "DATABASE_UNAVAILABLE", ... }` when the database is unreachable.

The counter is one row, incremented with a single `UPDATE … RETURNING` statement, so concurrent pings from any number of instances are never lost.

## Run everything with Docker

Needs Docker Desktop running.

```bash
cp .env.example .env          # then set DB_PASSWORD
docker compose up --build
```

Open http://localhost:8000. Ping a few times and watch **served by** alternate between `backend-1` and `backend-2`.

Things to try:

```bash
docker compose stop backend-2      # pings keep working, all served by backend-1
docker compose start backend-2
docker compose restart backend-1 backend-2   # totals survive restarts
docker compose down                # keeps the data volume; add -v to reset the counter
```

## Develop without Docker for the apps

1. Database only: `docker compose up -d postgres`
2. Backend (needs JDK 21):
   ```bash
   cd backend
   DB_PASSWORD=change-me ./mvnw spring-boot:run      # PowerShell: $env:DB_PASSWORD="change-me"; .\mvnw spring-boot:run
   ```
3. Frontend (needs Node 20+):
   ```bash
   cd frontend
   npm install
   npm run dev                                         # http://localhost:5173, /api proxied to :8080
   ```

## Tests

```bash
cd backend
./mvnw test
```

The tests start a real PostgreSQL with Testcontainers, so Docker must be running (without Docker they are skipped). `CounterConcurrencyTest` sends 500 pings on 32 threads and checks the total rose by exactly 500.

## Configuration

The backend reads everything from environment variables, so one image runs everywhere.

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/pingpong` | JDBC URL (RDS endpoint on AWS) |
| `DB_USERNAME` | `pingpong` | Database user |
| `DB_PASSWORD` | *(none)* | Database password, never baked into the image |
| `SERVER_PORT` | `8080` | HTTP port |
| `INSTANCE_ID` | EC2 instance id, else host name | Shown as "served by" |
| `APP_VERSION` | version from `pom.xml` | Shown as "version" |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Only needed when the page is on another origin |
| `SWAGGER_ENABLED` | `true` | Serve the Swagger page and the OpenAPI JSON |

## Roadmap

- [x] Milestone 1 – Frontend
- [x] Milestone 2 – Backend
- [x] Milestone 3 – Local integration (run and verify)
- [x] Milestone 4 – Docker Compose (run and verify)
- [x] Milestone 5 – AWS: RDS, EC2, ALB, Auto Scaling
- [x] Milestone 6 – S3 + CloudFront + HTTPS
- [x] Milestone 7 – Failure, scaling and rolling-deployment tests, CloudWatch
- [ ] Milestone 8 – Demo
