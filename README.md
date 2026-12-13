# EventBook

EventBook is a pnpm monorepo for discovering events and booking tickets. It uses NestJS and PostgreSQL/Sequelize for the API and React, Vite, Tailwind CSS, and TanStack Query for the web application.

### Home page

![EventBook home page](screenshot/eventbooksc1.png)

### Event discovery

![EventBook event cards](screenshot/eventbooksc2.png)

### Event details and booking

![EventBook event details](screenshot/eventbooksc3.png)


## Prerequisites

- Node.js 20 or newer
- pnpm 10 or newer
- Docker and Docker Compose

## Initial setup

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
pnpm install
```

Update the environment files before starting the application:

- `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USER`, and `DATABASE_PASSWORD`
- `JWT_SECRET`
- `API_PORT`, `WEB_PORT`, and `CORS_ORIGIN`
- `VITE_API_URL` in `apps/web/.env.local`

Do not commit real credentials or secrets.

## Database setup

Start PostgreSQL:

```bash
docker compose up -d postgres
```

Run migrations:

```bash
pnpm migration:run
```

Seed the database:

```bash
pnpm seed:run
```

Reset the database completely and restore the seed data:

```bash
pnpm db:reset
```

Additional database commands:

```bash
pnpm migration:undo
pnpm migration:undo:all
pnpm seed:undo
```

## Seeded accounts

All seeded accounts use the password:

```text
EventBook@123
```

- Admin: `admin@eventbook.dev`
- User: `shivam@example.com`

## Run the application

Start the API and web application together:

```bash
pnpm dev
```

Application URLs:

- Frontend: `http://localhost:8000`
- API: `http://localhost:8001/api`
- Swagger: `http://localhost:8001/api/docs`
- API health: `http://localhost:8001/api/health`

Run packages independently:

```bash
pnpm --filter @eventbook/api start:dev
pnpm --filter @eventbook/web dev
```

## Workspace commands

```bash
pnpm build
pnpm lint
pnpm test
pnpm typecheck
pnpm format
```

## Features

- User and admin registration
- JWT authentication
- Role-based event management
- Admin-owned event create, update, delete, and seat management
- Public event discovery and search
- Transactional ticket booking and seat inventory updates
- Booking cancellation with ownership and completed-event checks
- Responsive React frontend with authenticated routes


