# Menu Management System

[![Frontend](https://img.shields.io/badge/frontend-Next.js%2013-000000?logo=nextdotjs)](https://nextjs.org/)
[![Backend](https://img.shields.io/badge/backend-NestJS%208-E0234E?logo=nestjs)](https://nestjs.com/)
[![Database](https://img.shields.io/badge/database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![ORM](https://img.shields.io/badge/ORM-Prisma-2D3748?logo=prisma)](https://www.prisma.io/)

A full-stack hierarchical menu management application for creating, inspecting, updating, and removing menu structures. The repository contains a Next.js user interface and a NestJS REST API backed by PostgreSQL.

## Table of Contents

- [Features](#features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Repository Layout](#repository-layout)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Database and Prisma](#database-and-prisma)
- [REST API](#rest-api)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Production Build](#production-build)
- [Troubleshooting](#troubleshooting)
- [Known Integration Notes](#known-integration-notes)
- [Security and Deployment Considerations](#security-and-deployment-considerations)
- [Contributing](#contributing)

## Features

- Create root-level and nested menu items
- Represent menu hierarchy with parent-child relationships
- Assign menu depth and display order
- Retrieve menu data as a nested hierarchy or root-only list
- Inspect and edit menu details from the dashboard
- Delete menu items while safely clearing child references
- Explore interactive API documentation in development mode
- Validate request bodies through NestJS DTOs and `class-validator`

## System Architecture

```mermaid
flowchart LR
    U[Browser] -->|HTTP| F[Next.js Frontend]
    F -->|REST JSON| B[NestJS API]
    B -->|Prisma Client| P[(PostgreSQL)]

    subgraph Frontend
        F
    end

    subgraph Backend
        B
        P
    end
```

The frontend is responsible for presentation and menu-tree interaction. The backend exposes menu operations, validates incoming payloads, and translates requests through Prisma into PostgreSQL.

## Technology Stack

### Frontend

| Area | Technology |
|---|---|
| Framework | Next.js 13 |
| UI | React 18, TypeScript |
| Styling | Tailwind CSS |
| Components | Radix UI, MUI Icons |
| State/data | React hooks and Zustand |
| Forms | React Hook Form |

### Backend

| Area | Technology |
|---|---|
| Framework | NestJS 8 |
| Language | TypeScript |
| ORM | Prisma 4 |
| Database | PostgreSQL |
| Validation | `class-validator` and `class-transformer` |
| API documentation | Swagger/OpenAPI |
| Testing | Jest and Supertest |

## Repository Layout

```text
.
├── menu-management-backend/
│   ├── prisma/
│   │   ├── migrations/          # Versioned PostgreSQL migrations
│   │   └── schema.prisma        # Menu model and database configuration
│   ├── src/
│   │   ├── menu/                # Menu module, DTOs, entity, controller, and service
│   │   ├── prisma/              # Prisma module and application service
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── test/                    # End-to-end test configuration and specs
└── menu-management-frontend/
    ├── app/                     # Next.js App Router pages
    ├── components/              # Menu and reusable UI components
    ├── lib/
    │   ├── api/                 # API client functions
    │   ├── hooks/               # Menu data and selection hooks
    │   └── types/               # Shared frontend types
    └── public/                  # Static assets
```

## Prerequisites

- Node.js 18 or newer
- npm
- PostgreSQL 13 or newer
- Git

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/vishalranaut/menu-management-system.git
cd menu-management-system
```

### 2. Configure PostgreSQL

Create a PostgreSQL database, for example:

```sql
CREATE DATABASE menu_management;
CREATE USER menu_app WITH ENCRYPTED PASSWORD 'replace-with-a-secure-password';
GRANT ALL PRIVILEGES ON DATABASE menu_management TO menu_app;
```

### 3. Configure and start the backend

```bash
cd menu-management-backend
npm install

cat > .env <<'EOF'
DATABASE_URL="postgresql://menu_app:replace-with-a-secure-password@localhost:5432/menu_management?schema=public"
PORT=8000
NODE_ENV=development
EOF

npm run prisma:generate
npm run prisma:migrate:deploy
npm run start:dev
```

The API will be available at `http://localhost:8000`. Swagger UI will be available at `http://localhost:8000/api` when `NODE_ENV=development`.

### 4. Start the frontend

Open a second terminal:

```bash
cd menu-management-frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

The frontend API base URL is defined in `lib/api/config.ts`. Keep it aligned with the backend port; the default intended pairing is `http://localhost:8000`.

## Configuration

### Backend environment variables

| Variable | Required | Default | Description |
|---|---:|---|---|
| `DATABASE_URL` | Yes | - | PostgreSQL connection URL consumed by Prisma |
| `PORT` | No | `3000` | HTTP port used by the NestJS server |
| `NODE_ENV` | No | - | Set to `development` to expose Swagger at `/api` |

Example PostgreSQL URL:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
```

Never commit `.env` files or real credentials.

### Frontend API configuration

The API origin is currently configured in one place:

```ts
export const API_BASE_URL = "http://localhost:8000";
```

For deployment, replace this with a build-time environment-backed value rather than a hard-coded localhost URL.

## Database and Prisma

The Prisma schema defines a single `Menu` model:

| Field | Type | Purpose |
|---|---|---|
| `id` | UUID string | Primary identifier |
| `name` | String | Display label |
| `parentId` | String, nullable | Parent menu reference |
| `parent` | Menu relation | Optional parent node |
| `children` | Menu relation | Child nodes |
| `depth` | Integer | Hierarchy depth |
| `order` | Integer | Relative display order |
| `createdAt` | DateTime | Creation timestamp |
| `updatedAt` | DateTime | Last update timestamp |

Deleting a menu sets its children's `parentId` to `null`, preserving the children as root nodes.

Common Prisma commands:

```bash
npm run prisma:generate        # Generate the Prisma client
npm run prisma:migrate:dev     # Create a development migration
npm run prisma:migrate:deploy  # Apply pending migrations
npm run prisma:migrate:reset   # Reset the database and reapply migrations
```

Use `prisma:migrate:reset` only in disposable local or test databases.

## REST API

The API base path is `/menu`.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/menu/create` | Create a menu item |
| `GET` | `/menu/list` | Return menus as a nested hierarchy |
| `GET` | `/menu/root` | Return only root menus |
| `GET` | `/menu/:id` | Retrieve a menu by ID |
| `PATCH` | `/menu/:id` | Update a menu |
| `DELETE` | `/menu/:id` | Delete a menu |

### Create a menu

```bash
curl --request POST http://localhost:8000/menu/create \
  --header "Content-Type: application/json" \
  --data '{
    "name": "Administration",
    "parentId": null,
    "depth": 0,
    "order": 1
  }'
```

Create a child by supplying the parent UUID:

```bash
curl --request POST http://localhost:8000/menu/create \
  --header "Content-Type: application/json" \
  --data '{
    "name": "User Management",
    "parentId": "00000000-0000-4000-8000-000000000000",
    "depth": 1,
    "order": 1
  }'
```

### Update a menu

```bash
curl --request PATCH http://localhost:8000/menu/<uuid> \
  --header "Content-Type: application/json" \
  --data '{
    "name": "Access Management",
    "order": 2
  }'
```

### Retrieve menus

```bash
curl http://localhost:8000/menu/list
```

### Delete a menu

```bash
curl --request DELETE http://localhost:8000/menu/<uuid>
```

The global validation pipe rejects unknown properties and validates `name`, `parentId`, `depth`, and `order` according to the DTO definitions.

## Development Workflow

Run each service independently:

```bash
# Terminal 1
cd menu-management-backend
npm run start:dev

# Terminal 2
cd menu-management-frontend
npm run dev
```

Backend scripts:

| Command | Purpose |
|---|---|
| `npm run start:dev` | Start in watch mode |
| `npm run start:debug` | Start with Node.js debugging |
| `npm run build` | Compile to `dist/` |
| `npm run lint` | Lint and fix TypeScript files |
| `npm run format` | Format source and test files |

Frontend scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run Next.js lint rules |

## Testing

Backend unit tests:

```bash
cd menu-management-backend
npm test
```

Coverage:

```bash
npm run test:cov
```

Watch mode:

```bash
npm run test:watch
```

Backend end-to-end tests:

```bash
npm run test:e2e
```

The frontend currently does not define a test script. Add focused tests with the repository's existing Next.js/React toolchain before expanding business logic.

## Production Build

Build the backend:

```bash
cd menu-management-backend
npm install
npm run prisma:generate
npm run build
npm run prisma:migrate:deploy
npm run start:prod
```

Build the frontend:

```bash
cd menu-management-frontend
npm install
npm run build
npm run start
```

Set `NODE_ENV=production` for the backend to keep Swagger documentation disabled. Configure a persistent PostgreSQL service and HTTPS reverse proxy in production.

## Troubleshooting

### `ECONNREFUSED` from the frontend

Confirm that the backend is running and that `lib/api/config.ts` uses the backend's actual host and port.

### Prisma cannot connect to PostgreSQL

- Confirm PostgreSQL is running.
- Verify the database name, credentials, host, port, and schema.
- Check that `DATABASE_URL` is present in `menu-management-backend/.env`.
- Run `npm run prisma:generate` after environment or schema changes.

### Migration fails

Inspect the migration history, confirm database permissions, and verify that the URL points to the intended database:

```bash
npx prisma migrate status
npx prisma migrate deploy
```

### Port already in use

Change `PORT` for the backend or stop the process occupying the port. Update the frontend API origin to match.

### Swagger is unavailable

Swagger is enabled only when `NODE_ENV=development`. Set the variable before starting the backend.

## Known Integration Notes

- The backend defaults to port `3000`, but the frontend API configuration points to port `8000`. Set `PORT=8000` on the backend for the intended local setup.
- The frontend currently sends menu updates with `PUT`, while the backend controller defines `PATCH`. Update one side so HTTP methods and API routes are consistent.
- Menu IDs are UUIDs, so route parameter parsing should use UUID-aware validation rather than numeric parsing.
- The backend module and an internal symbol contain legacy article-related names (`ArticlesModule`). This does not change runtime behavior but should be cleaned up during refactoring.
- The application does not currently include authentication, authorization, rate limiting, pagination, or audit logging.

## Security and Deployment Considerations

Before exposing the application publicly:

- Add authentication and role-based authorization
- Restrict CORS origins instead of allowing every origin
- Move API configuration to environment variables
- Add request rate limiting and security headers
- Validate that parent IDs belong to a valid menu and prevent cyclic relationships
- Add request, API, and database logging
- Store secrets in a managed secret store
- Run database migrations separately from application startup in CI/CD
- Use HTTPS and a reverse proxy
- Add database backups and restore procedures
- Review Prisma migration permissions and least-privilege database roles

## Contributing

1. Create a focused feature or fix branch.
2. Keep backend and frontend changes in the same change set when API contracts change.
3. Format and lint affected code.
4. Add unit or end-to-end tests for behavioral changes.
5. Run backend tests and both service builds before submitting.
6. Document configuration or endpoint changes in this README.
