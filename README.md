# Smart Water Management System

Smart Water Management System (SWMS) is an MVP for managing municipal or utility water operations. The repository is split into a Laravel API backend and a React frontend workspace.

## Current Status

- Backend is the primary active development area.
- Frontend is intentionally reduced to a landing page while frontend feature development is handled separately.
- The backend already includes modules for authentication, consumers, billing, meter readings, complaints, employees, inventory, GIS, reports, and citizen portal access.

## Business Scope

SWMS is designed to support day-to-day utility workflows such as:

- Consumer registration and profile management
- Meter reading capture and synchronization
- Bill generation and payment processing
- Complaint intake, assignment, resolution, and closure
- Employee and field staff management
- Inventory and asset tracking
- GIS-linked consumer location updates
- Dashboard summaries and operational reports
- Citizen self-service for bill lookup and complaint submission

## User Roles

The backend currently defines these roles:

- `super_admin`
- `admin`
- `billing_staff`
- `meter_reader`
- `technician`
- `accountant`
- `citizen`

## Tech Stack

### Backend

- PHP 8.2+
- Laravel 12
- Laravel Sanctum for API authentication
- PHPUnit 11 for testing
- SQLite by default, with MySQL, MariaDB, PostgreSQL, and SQL Server support available in configuration

### Frontend

- React 19
- TypeScript 6
- Vite 8
- Redux Toolkit
- React Router

## Repository Layout

```text
SWMS/
|-- backend/   Laravel API, database, tests, and backend asset pipeline
|-- frontend/  React/Vite SPA workspace
`-- README.md  Project-level documentation
```

Important backend locations:

- `backend/app/Modules` modular business domains
- `backend/routes/api.php` API route definitions
- `backend/database/migrations` database schema history
- `backend/tests` feature and unit tests

Important frontend locations:

- `frontend/src/App.tsx` active route configuration
- `frontend/src/pages/LandingPage.tsx` current home page
- `frontend/src/components` shared UI components

## Target Modular Structure

The project is intended to evolve toward the following modular backend and frontend layout.

### Backend Target Structure

```text
backend/
|
|-- app/
|   |
|   |-- Modules/
|   |   |-- Auth/
|   |   |   |-- Controllers/
|   |   |   |-- Services/
|   |   |   |-- Requests/
|   |   |   `-- Resources/
|   |   |
|   |   |-- Dashboard/
|   |   |   |-- Controllers/
|   |   |   |-- Services/
|   |   |   `-- Resources/
|   |   |
|   |   |-- Consumer/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- Repositories/
|   |   |   |-- Requests/
|   |   |   |-- Policies/
|   |   |   `-- Resources/
|   |   |
|   |   |-- MeterReading/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- Repositories/
|   |   |   `-- Resources/
|   |   |
|   |   |-- Billing/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- BillingEngine/
|   |   |   |-- Repositories/
|   |   |   `-- Resources/
|   |   |
|   |   |-- Payment/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- Gateways/
|   |   |   |   |-- Esewa/
|   |   |   |   |-- Khalti/
|   |   |   |   `-- Fonepay/
|   |   |   `-- Resources/
|   |   |
|   |   |-- Complaint/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   `-- Resources/
|   |   |
|   |   |-- Inventory/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- Repositories/
|   |   |   `-- Resources/
|   |   |
|   |   |-- Employee/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   `-- Resources/
|   |   |
|   |   |-- RolesPermissions/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   `-- Policies/
|   |   |
|   |   |-- Notification/
|   |   |   |-- SMS/
|   |   |   |-- Email/
|   |   |   `-- Services/
|   |   |
|   |   |-- Reports/
|   |   |   |-- Controllers/
|   |   |   |-- Services/
|   |   |   `-- Exports/
|   |   |
|   |   `-- Shared/
|   |       |-- Traits/
|   |       |-- Helpers/
|   |       |-- Constants/
|   |       |-- Exceptions/
|   |       `-- Services/
|   |
|   |-- Models/
|   |-- Jobs/
|   |-- Events/
|   |-- Listeners/
|   `-- Providers/
|
|-- routes/
|   |-- api.php
|   |-- auth.php
|   |-- billing.php
|   |-- consumer.php
|   |-- payment.php
|   |-- complaint.php
|   |-- inventory.php
|   |-- employee.php
|   `-- reports.php
|
|-- database/
|   |-- migrations/
|   |-- seeders/
|   `-- factories/
|
|-- storage/
|-- tests/
|-- config/
`-- docker/
```

### Frontend Target Structure

```text
frontend/
|
|-- src/
|
|-- app/
|   |-- router/
|   |-- store/
|   `-- providers/
|
|-- layouts/
|   |-- DashboardLayout/
|   |-- AuthLayout/
|   `-- ConsumerLayout/
|
|-- modules/
|   |-- dashboard/
|   |   |-- pages/
|   |   |-- components/
|   |   |-- hooks/
|   |   |-- services/
|   |   `-- types/
|   |
|   |-- consumers/
|   |   |-- pages/
|   |   |-- forms/
|   |   |-- tables/
|   |   |-- hooks/
|   |   `-- services/
|   |
|   |-- meter-reading/
|   |   |-- pages/
|   |   |-- components/
|   |   `-- services/
|   |
|   |-- billing/
|   |   |-- pages/
|   |   |-- forms/
|   |   |-- tables/
|   |   `-- services/
|   |
|   |-- payments/
|   |   |-- pages/
|   |   |-- tables/
|   |   `-- services/
|   |
|   |-- complaints/
|   |   |-- pages/
|   |   |-- forms/
|   |   `-- services/
|   |
|   |-- inventory/
|   |   |-- pages/
|   |   |-- forms/
|   |   |-- tables/
|   |   `-- services/
|   |
|   |-- employees/
|   |   |-- pages/
|   |   |-- forms/
|   |   `-- services/
|   |
|   |-- roles-permissions/
|   |   |-- pages/
|   |   |-- forms/
|   |   `-- services/
|   |
|   |-- reports/
|   |   |-- pages/
|   |   |-- charts/
|   |   `-- services/
|   |
|   `-- settings/
|       |-- pages/
|       `-- services/
|
|-- components/
|   |-- ui/
|   |-- forms/
|   |-- tables/
|   |-- charts/
|   |-- modals/
|   |-- cards/
|   `-- shared/
|
|-- services/
|   |-- api.ts
|   |-- axios.ts
|   `-- endpoints.ts
|
|-- hooks/
|-- lib/
|-- types/
|-- utils/
|-- constants/
|-- assets/
`-- public/
```

This structure should be treated as the target architecture for ongoing module organization, routing separation, shared services, and future team collaboration.

## Backend Modules

The backend is organized by feature modules under `backend/app/Modules`:

- Auth
- Billing
- CitizenPortal
- Complaint
- Consumer
- Dashboard
- Employee
- GIS
- Inventory
- MeterReading
- Notification
- Payment
- Report

## API Overview

All API routes are defined in `backend/routes/api.php` and are served under the standard Laravel `/api` prefix.

### Public Endpoints

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/citizen/lookup`
- `POST /api/citizen/bills`
- `POST /api/citizen/complaints`

### Authenticated Endpoints

Authenticated routes use Sanctum and cover:

- Profile management
- Dashboard summaries and analytics
- Consumer CRUD and search
- Bill listing, generation, and overdue reporting
- Payment listing and processing
- Meter reading submission and sync
- Complaint lifecycle actions
- Employee management
- Inventory and asset management
- GIS map data and consumer location updates
- Reports for collection, revenue, consumers, complaints, and outstanding balances

### Health Check

- `GET /up`

## Local Development Setup

## Prerequisites

- PHP 8.2 or later
- Composer 2.x
- Node.js 20+ and npm
- SQLite, MySQL, MariaDB, PostgreSQL, or SQL Server

## Backend Setup

1. Move into the backend workspace.

```sh
cd backend
```

2. Install PHP dependencies.

```sh
composer install
```

3. Create the environment file.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux:

```sh
cp .env.example .env
```

4. If you want to use the default SQLite configuration, create the database file.

```sh
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
```

5. If you want to use MySQL, MariaDB, PostgreSQL, or SQL Server instead, update the `DB_CONNECTION` and related `DB_*` values in `backend/.env` before running migrations.

6. Generate the Laravel app key.

```sh
php artisan key:generate
```

7. Run database migrations.

```sh
php artisan migrate
```

8. Install backend JavaScript dependencies.

```sh
npm install
```

9. Start the backend development stack.

```sh
composer run dev
```

The backend `dev` script starts:

- Laravel development server
- Queue listener
- Log tailing via Pail
- Vite for backend assets

The API is typically available at `http://127.0.0.1:8000/api`.

## Frontend Setup

1. Move into the frontend workspace.

```sh
cd frontend
```

2. Install dependencies.

```sh
npm install
```

3. Start the frontend dev server.

```sh
npm run dev
```

The frontend dev server is typically available at `http://127.0.0.1:5173`.

## Useful Commands

### Backend

cd backend

```sh
composer test
coposer install
php artisan key:generate
php artisan migrate:fresh
php artisan serve
```

### Frontend

```sh
npm run dev
npm run build
npm run lint
```

## Configuration Notes

- The default backend `.env.example` uses SQLite.
- `SESSION_DRIVER`, `CACHE_STORE`, and `QUEUE_CONNECTION` are set to database-backed drivers by default.
- Laravel Sanctum is installed for API authentication.
- The frontend currently does not read any custom `VITE_*` environment variables from source code.

## Current Frontend Scope

At the moment, the frontend workspace is intentionally simplified:

- Only the home route is active.
- `frontend/src/App.tsx` routes every request back to the landing page.
- `frontend/src/pages/LandingPage.tsx` is the active page.
- Other page folders remain in place for future frontend work, but their previous page components were removed from active use.

## Suggested Development Workflow

- Backend developers can work directly against the Laravel API using Postman, Insomnia, or Swagger-style documentation generated later.
- Frontend developers can run the React workspace separately and integrate against the backend API base URL.
- Keep backend module changes aligned with route definitions in `backend/routes/api.php` and schema changes in `backend/database/migrations`.

## Additional Notes

- The backend and frontend each have their own package managers and startup commands.
- If you are onboarding a new team member, start with this root README, then use `backend/README.md` or `frontend/README.md` for workspace-specific details.