# Nioface

A social media site. The frontend is in `frontend/` and the API is in `backend/`.

## Run with Docker

Docker Desktop must be running. Run these commands in the project root (the folder with `docker-compose.yml`).

### Development

```bash
docker compose --profile dev up --build --watch dev
```

Open http://localhost:5174. The log shows port 5173, which is the port inside the container. The terminal stays open while the server runs, and saved files are copied into the container.

### Production

```bash
docker compose up -d --build
```

Open http://localhost:8080. Run it again after changing code.

### Other commands

| Task | Command |
|---|---|
| See running containers | `docker compose --profile dev ps` |
| See logs | `docker compose --profile dev logs -f` |
| Stop and remove containers | `docker compose --profile dev down` |
| Rebuild from scratch | `docker compose --profile dev build --no-cache` |

## Run without Docker

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Backend

The Docker commands above also start the API at http://localhost:4000, with PostgreSQL and Redis.

To work on the API without rebuilding the image (stop the `api` container first, both use port 4000):

```bash
docker compose up -d postgres redis
cd backend
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

### Load test with k6

```powershell
$env:RATE_LIMIT_PER_MINUTE=1000000; $env:LOG_LEVEL='warn'; docker compose up -d --build api
docker compose --profile load run --rm k6
```

The rate limit is raised because all k6 requests come from one address.

### PM2

The `api` container runs 2 processes by default (`WEB_INSTANCES` changes this).

```bash
docker compose exec api npx pm2 list
docker compose exec api npx pm2 monit
```

## More documentation

- [Architecture](docs/architecture.md)
- [System design](docs/system-design.md)
- [Business model](docs/business-model.md)
- [Docker](docs/docker.md)
- [Performance](docs/performance.md)
- [Rules for AI agents](AGENT.md)

## Sign in locally

Sign-up and password reset send a 6-digit code by email.

### Sending real email

1. With Gmail, turn on 2-Step Verification, then create an app password in your Google account.
2. Copy `.env.example` to `.env` in the project folder and fill in `SMTP_USER` and `SMTP_PASS`.
3. Restart the API: `docker compose up -d api`.

For `npm run dev` in `backend/`, put the same values in `backend/.env`.

### Without email

When `SMTP_HOST` is empty, the codes are written to the API log:

```bash
docker compose logs api | grep mail
```

`npm run db:seed` in `backend/` also creates accounts for testing: `demo@gmail.com` (super admin) and `admin@gmail.com` (admin), both with the password `12345678`. The password is very weak, so never create this account on a public server (the seed skips it when `NODE_ENV=production`). The k6 load test signs in with it.
