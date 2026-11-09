# Architecture overview

```text
┌─────────────────────────────────────────────────────┐
│                   Angular 21 Web                    │
│  Standalone root component · Signals · HttpClient    │
│  Dashboard · Project overview · Task management      │
└──────────────────────────┬──────────────────────────┘
                           │ REST / JSON
                           ▼
┌─────────────────────────────────────────────────────┐
│                 Express 5 API                       │
│  Routes · Zod validation · Helmet · CORS             │
│  Projects · Tasks · Activity · Health                │
└──────────────────────────┬──────────────────────────┘
                           │
                           ▼
              In-memory demo repository

Production evolution: PostgreSQL + Prisma, authenticated
users, tenant-scoped authorization, audit persistence,
and Socket.IO events.
```

## Design boundaries

- The Angular UI owns presentation state and uses a typed task/project model.
- The API validates write payloads at the boundary with Zod.
- The API owns task/project mutation and returns JSON resources.
- The current in-memory repository is deliberately small and replaceable; it is intended for local demos, not multi-instance production use.
