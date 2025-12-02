# RBJT Global Architecture & Runbook

This document describes how the repository maps to the blue/green layout under `/srv`, how traffic flows through the gateway → BFF → microservices stack, and how to start everything locally with Docker Compose.

## Topology (blue/green aware)
- **Frontends** (`frontend/web`, `frontend/admin`, etc.) only talk to the **BFF**, never directly to microservices or databases.
- **Gateway (port 9000)** terminates client traffic, applies cross-cutting policies (CORS, rate-limit hooks, logging), and forwards `/bff/*` to the BFF plus `/api/*` to the respective services.
- **BFF (port 4000)** orchestrates user/cart/order/payment flows and shapes responses per client channel.
- **Microservices (ports 4101–4105)**: user, product, order, payment, shipping. All connect to **MySQL**; Redis is available for caching/session throttling.
- **Data layer**: MySQL for system of record; Redis for cache/session/ratelimiting. Seed data lives in `database/seed.sql` (demo account: `zzgfdsa` / `zzb12580-A`).
- **Blue/green**: production deployments land in `/srv/prod-blue` and `/srv/prod-green` with `/srv/prod` symlinked to the active slot. Compose/YAML/scripts live in `prod-config` for CI-driven rollouts.

## Local full-stack start (mirrors production flow)
1. Ensure Docker/Compose are available.
2. From the repo root, run:
   ```bash
   docker-compose up --build
   ```
3. Access points:
   - Gateway: http://localhost:9000 (BFF via `/bff`, services via `/api/*`).
   - Frontend (through gateway catch-all): http://localhost:9000/ or direct http://localhost:3000/ if bypassing the gateway.
   - BFF health: http://localhost:4000/health (or http://localhost:9000/bff/health through gateway).
   - Microservices health: `http://localhost:4101/health` … `4105/health`.

## CI/CD & health
- `ai_e2e_check.sh` and the generated `ai_e2e_check_report*.md` capture automated end-to-end checks used in deployments.
- Blue/green helper scripts reside under `prod-config/scripts` alongside environment overlays in `prod-config/env`.

## Artifacts
- Updated architecture SVG: `docs/rbjt-architecture.svg` (export-ready for runbooks, wikis, or dashboards).
