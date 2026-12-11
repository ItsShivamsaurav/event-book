# EventBook

A pnpm monorepo foundation for an event ticket booking system built with NestJS, PostgreSQL/Sequelize, React, Vite, and Tailwind CSS.

## Prerequisites

- Node.js 20 or newer
- pnpm 10 or newer
- Docker with Docker Compose

## Setup

```bash
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
pnpm install
```

Set `DATABASE_PASSWORD` and any other environment values in `.env`. Never commit real secrets.

## Start PostgreSQL

```bash
docker compose up -d postgres
```

## Run the application

```bash
pnpm dev
```

Frontend: `http://localhost:8000`  
Backend: `http://localhost:8001/api`  
Swagger: `http://localhost:8001/api/docs`  
Health: `http://localhost:8001/api/health`

## Run packages independently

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

This initial template intentionally contains API and frontend placeholders only. Business logic will be implemented in approved phases.
