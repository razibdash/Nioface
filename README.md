# Nioface

A social media site. The frontend is in `frontend/`. The backend is not built yet.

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

## More documentation

- [Architecture](docs/architecture.md)
- [Docker](docs/docker.md)
- [Performance](docs/performance.md)
- [Rules for AI agents](AGENT.md)
