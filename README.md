# Todo Task Manager

Simple Todo-Task-Manager with an ASP.NET Core backend and a React + TypeScript frontend.

> **Single-user only.** The data model has no `userId` field and the API does not filter tasks by user. All tasks are shared in a single list. Multi-user support would require adding a user identity model and per-user filtering at the API and data layers.

Project layout

- `src/backend` — ASP.NET Core Web API (hosts built frontend from `wwwroot`, uses SQLite `tasks.db`).
- `src/frontend` — Vite + React + TypeScript SPA. Build output is written to `../backend/wwwroot`.

Requirements

- .NET SDK 8.0
- Node.js (16+) and `npm`

Quick start — build frontend and run backend

1. Build frontend (produces files in backend `wwwroot`):

```bash
cd src/frontend
npm install
npm run build
```

2. Restore and run the backend API (serves the SPA from `wwwroot`):

```bash
cd src/backend
dotnet restore
dotnet run
# or from repo root:
dotnet run --project src/backend/TodoBackend.csproj --urls http://localhost:5000
```

Open the app in your browser at http://localhost:5000

Development notes

- To run the frontend in dev mode with a proxy to the backend API:

```bash
cd src/frontend
npm run dev
```

- Vite is configured to proxy `/api` requests to `http://localhost:5000` during development. See `src/frontend/vite.config.ts`.
- The backend uses SQLite by default. The DB file is `src/backend/tasks.db` (create/delete to reset data).
- Swagger UI is available in development at `http://localhost:5000/swagger`.

Regenerating API types

The frontend TypeScript types in `src/frontend/src/api-types.gen.ts` are auto-generated from the
backend's OpenAPI spec. Regenerate them whenever the backend DTOs change:

1. Build the backend and emit `openapi.json`:

```bash
# From repo root
dotnet tool restore
dotnet build src/backend/TodoBackend.csproj
cd src/backend
dotnet swagger tofile --output ../frontend/openapi.json bin/Debug/net8.0/TodoBackend.dll v1
```

2. Generate TypeScript types from the spec:

```bash
cd src/frontend
npm run generate:api
```

The script is defined as `"generate:api"` in `src/frontend/package.json` and uses `openapi-typescript`.

Tests

- Unit tests live in `src/backend/Tests`. Run them with:

```bash
dotnet test src/backend/Tests/TodoBackend.Tests.csproj
```

- Frontend unit tests use [Jest](https://jestjs.io/) with `ts-jest`. Test files live in `src/frontend/src/__tests__`. Run them with:

```bash
cd src/frontend
npm install   # if not already done
npm test
```

Key files

- `src/backend/Program.cs` — app startup and DI registration
- `src/backend/Controllers/TasksController.cs` — API endpoints for tasks
- `src/backend/Services/TaskService.cs` — business logic for tasks
- `src/frontend/src` — React app sources (see `src/frontend/src/components/TaskList.tsx`)

Troubleshooting

- If the backend fails to build because files are locked, stop any running `dotnet run` instance that serves the project.
- If the frontend fails to fetch the API during dev, confirm the backend is running and that `vite` proxy port matches the backend URL.

Possible future features

- Add login authentication and multi-user support. HTTP -> HTTPS using JWT.
- Add user_id to database, always filter get requests by user_id, passed as claim in JWT.
- Search endpoint and change frontend to search/filter on backend instead of using DataGrid.
- Task priorities (e.g. low/medium/high) with sorting and visual indicators.
- Recurring tasks — repeat on a schedule (daily, weekly, etc.).
- Subtasks and/or linking related tasks.
- Task categories or tags for grouping and filtering.
- Soft delete / archive completed tasks instead of permanent delete, with a restore option.
- Bulk actions — mark multiple tasks complete or delete multiple at once.
- Due date reminders via browser notifications or email (requires notification/email service).
- Optimistic UI updates — reflect mutations immediately in the UI before the server confirms, then roll back on error.


Next steps (suggestions)

- Add a Dockerfile for the backend and frontend build stage.
- Add integration tests for API + in-memory web host.
- Consider e2e testing with Cypress.
- See in-code TODO comments for other suggestions.
