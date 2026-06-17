# Smart Water Management System

Smart Water Management System (SWMS) is a Laravel and React application for water utility operations, including consumer management, billing, payments, complaints, field meter reading, inventory, GIS, and reporting.

## Repository Layout

```text
SWMS/
|-- backend/   Laravel 12 API, database, queues, tests, and backend asset pipeline
|-- frontend/  React 19 + Vite 8 frontend application
|-- SWMS.pdf   Project reference document
```

## Backend Scope

The backend currently includes these feature modules under `backend/app/Modules`:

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

API routes are defined in `backend/routes/api.php` and are served under Laravel's `/api` prefix.

## Frontend Scope

The active frontend now lives entirely in `frontend/`.

Key routes include:

- `/`
- `/admin/login`
- `/consumer/login`
- `/consumer/register`
- `/meter-reader/login`

The frontend includes admin, consumer, and meter-reader portal flows, with route composition centered in `frontend/src/app/router/index.tsx`.

## Tech Stack

### Backend

- PHP 8.2+
- Laravel 12
- Laravel Sanctum
- PHPUnit 11

### Frontend

- React 19
- TypeScript 6
- Vite 8
- Redux Toolkit
- React Router
- Tailwind CSS 4

## Local Development

### Prerequisites

- PHP 8.2+
- Composer
- Node.js 20+
- npm

### Backend

```sh
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000
```

### Frontend

```sh
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

The frontend Vite dev server proxies `/api` requests to `http://localhost:8000`.

## Validation Commands

```sh
cd backend
php artisan test
```

```sh
cd frontend
npm run build
npm run lint
```
