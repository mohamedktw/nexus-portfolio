# Nexus — Project & Operations Workspace

A polished full-stack SaaS portfolio application built with **Angular 21**, **Node.js**, **Express**, and **TypeScript**. Nexus brings project delivery, team workload, task planning, and operational insights into one workspace.

![Nexus dashboard](docs/dashboard-preview.svg)

## Highlights

- Responsive, premium dashboard with light/dark themes
- Project portfolio with progress, health, owners, and deadlines
- Interactive task board with status filters and task creation
- Team workload and activity feed
- KPI cards and SVG-based analytics visualizations
- REST API with validation, centralized error handling, and demo seed data
- Angular standalone components, typed API service, and signals
- Express + TypeScript backend with a clean route/controller boundary

## Stack

| Area | Technology |
|---|---|
| Frontend | Angular 21, TypeScript, standalone components, Signals |
| Styling | Custom design system, responsive CSS |
| Backend | Node.js, Express, TypeScript |
| API | REST, CORS, Helmet, Zod validation |
| Tooling | npm workspaces, concurrently |

> This repository is a portfolio-ready foundation. The included API currently uses an in-memory demo store so it runs immediately without database credentials. A PostgreSQL/Prisma persistence layer, real authentication, and tenant isolation are documented as production extensions rather than being represented as already implemented.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

- Frontend: http://localhost:4200
- API health: http://localhost:4000/api/health
- API projects: http://localhost:4000/api/projects

The dashboard also includes seeded UI data so the interface remains useful while the API is starting.

## Build

```bash
npm run build
```

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |
| GET | `/api/tasks` | List tasks (optional `?status=`) |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task status/details |
| GET | `/api/activity` | Recent activity |

## Suggested next production steps

1. Replace the demo store with PostgreSQL + Prisma migrations.
2. Add secure authentication with short-lived access tokens, refresh-token rotation, and server-side revocation.
3. Enforce tenant-scoped authorization in every data query (not only in the UI).
4. Add Socket.IO events for task and activity updates.
5. Add unit, API integration, and Playwright end-to-end test suites.
6. Add CI checks, Docker deployment, observability, and rate limiting.

## GitHub portfolio setup

Create an empty GitHub repository named `nexus-project-management`, then run:

```bash
git init
git add .
git commit -m "feat: build Nexus full-stack project workspace"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nexus-project-management.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username. Add a live demo URL and screenshots to this README after deployment.

## License

MIT
