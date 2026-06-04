# SWMS Backend

This directory contains the Laravel 12 backend for the Smart Water Management System.

For the full project overview, read the root `README.md`. This file focuses on backend-specific setup and API structure.

## Backend Responsibilities

The backend provides:

- Authentication and profile management
- Consumer management
- Billing and payment processing
- Meter reading capture and synchronization
- Complaint management
- Employee management
- Inventory and asset management
- GIS-related data endpoints
- Dashboard metrics and reports
- Citizen portal lookup and complaint submission

## Stack

- PHP 8.2+
- Laravel 12
- Laravel Sanctum
- PHPUnit 11
- Vite for backend assets

## Directory Highlights

- `app/Modules` feature-based modules
- `app/Enums` shared enums such as user roles and status types
- `routes/api.php` API endpoints
- `database/migrations` schema history
- `tests/Feature` and `tests/Unit` test suites

## Target Backend Structure

The backend is intended to follow this modular layout as the codebase grows:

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
|   |   |-- Dashboard/
|   |   |   |-- Controllers/
|   |   |   |-- Services/
|   |   |   `-- Resources/
|   |   |-- Consumer/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- Repositories/
|   |   |   |-- Requests/
|   |   |   |-- Policies/
|   |   |   `-- Resources/
|   |   |-- MeterReading/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- Repositories/
|   |   |   `-- Resources/
|   |   |-- Billing/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- BillingEngine/
|   |   |   |-- Repositories/
|   |   |   `-- Resources/
|   |   |-- Payment/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- Gateways/
|   |   |   |   |-- Esewa/
|   |   |   |   |-- Khalti/
|   |   |   |   `-- Fonepay/
|   |   |   `-- Resources/
|   |   |-- Complaint/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   `-- Resources/
|   |   |-- Inventory/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   |-- Repositories/
|   |   |   `-- Resources/
|   |   |-- Employee/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   `-- Resources/
|   |   |-- RolesPermissions/
|   |   |   |-- Controllers/
|   |   |   |-- Models/
|   |   |   |-- Services/
|   |   |   `-- Policies/
|   |   |-- Notification/
|   |   |   |-- SMS/
|   |   |   |-- Email/
|   |   |   `-- Services/
|   |   |-- Reports/
|   |   |   |-- Controllers/
|   |   |   |-- Services/
|   |   |   `-- Exports/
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

## Setup

1. Install dependencies.

```sh
composer install
npm install
```

2. Create the environment file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS or Linux:

```sh
cp .env.example .env
```

3. If you are using the default SQLite configuration, create the database file.

```sh
php -r "file_exists('database/database.sqlite') || touch('database/database.sqlite');"
```

4. Or, if you are using another database engine, update `DB_CONNECTION` and related `DB_*` values in `.env`.

5. Generate the application key and run migrations.

```sh
php artisan key:generate
php artisan migrate
```

## Running Locally

Use the combined development script:

```sh
composer run dev
```

This starts:

- `php artisan serve`
- `php artisan queue:listen --tries=1 --timeout=0`
- `php artisan pail --timeout=0`
- `npm run dev`

## Useful Commands

```sh
composer test
php artisan migrate:fresh
php artisan route:list
php artisan queue:listen --tries=1 --timeout=0
php artisan pail
```

## API Surface

### Public Routes

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/citizen/lookup`
- `POST /api/citizen/bills`
- `POST /api/citizen/complaints`

### Protected Route Areas

- `/api/auth/*`
- `/api/dashboard/*`
- `/api/consumers*`
- `/api/bills*`
- `/api/payments*`
- `/api/meter-readings*`
- `/api/complaints*`
- `/api/employees*`
- `/api/inventory*`
- `/api/assets*`
- `/api/map-data`
- `/api/reports/*`

Authenticated routes use Sanctum.

## Modules

The backend is split into these feature modules:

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

## Default Local Configuration

- Database defaults to SQLite in `.env.example`
- Sessions use the database driver
- Cache uses the database driver
- Queue uses the database driver
- Health endpoint is available at `/up`
