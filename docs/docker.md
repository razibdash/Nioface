# Docker

Only the frontend runs in Docker for now, because there is no backend yet. Docker Desktop must be running. Run these commands in the project root.

## Production build

```
docker compose up -d --build
```

Open http://localhost:8080. nginx serves the built files. After changing code, run the same command again.

## Development with hot reload

```
docker compose --profile dev up --build --watch dev
```

Open http://localhost:5174. Saved files are copied into the container. A change to `package.json` rebuilds the image.

## Stop

```
docker compose --profile dev down
```

## Files

| File | Purpose |
|---|---|
| `docker-compose.yml` | The `web` and `dev` services |
| `frontend/Dockerfile` | Build stages for development and production |
| `frontend/nginx.conf` | Page routing, caching and gzip |
| `frontend/.dockerignore` | Files left out of the image |

nginx sends the `.gz` files made by the build. It does not send the `.br` files, which needs an nginx image with the Brotli module.
