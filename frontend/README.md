# SWMS Frontend

This directory contains the React frontend workspace for the Smart Water Management System.

For the full project overview, read the root `README.md`. This file focuses on frontend-specific status and setup.

## Current Status

The frontend has been intentionally simplified for now:

- Only the home route is active.
- `src/App.tsx` redirects all routes back to `/`.
- `src/pages/LandingPage.tsx` is the active page.
- Other page folders remain as placeholders for future frontend work.

## Stack

- React 19
- TypeScript 6
- Vite 8
- Redux Toolkit
- React Router

## Target Frontend Structure

The frontend is expected to grow toward this module-based structure:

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
|   |-- consumers/
|   |   |-- pages/
|   |   |-- forms/
|   |   |-- tables/
|   |   |-- hooks/
|   |   `-- services/
|   |-- meter-reading/
|   |   |-- pages/
|   |   |-- components/
|   |   `-- services/
|   |-- billing/
|   |   |-- pages/
|   |   |-- forms/
|   |   |-- tables/
|   |   `-- services/
|   |-- payments/
|   |   |-- pages/
|   |   |-- tables/
|   |   `-- services/
|   |-- complaints/
|   |   |-- pages/
|   |   |-- forms/
|   |   `-- services/
|   |-- inventory/
|   |   |-- pages/
|   |   |-- forms/
|   |   |-- tables/
|   |   `-- services/
|   |-- employees/
|   |   |-- pages/
|   |   |-- forms/
|   |   `-- services/
|   |-- roles-permissions/
|   |   |-- pages/
|   |   |-- forms/
|   |   `-- services/
|   |-- reports/
|   |   |-- pages/
|   |   |-- charts/
|   |   `-- services/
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

## Setup

1. Install dependencies.

```sh
npm install
```

2. Start the local development server.

```sh
npm run dev
```

3. Build for production.

```sh
npm run build
```

4. Run lint checks.

```sh
npm run lint
```

## Important Files

- `src/App.tsx` route entry point
- `src/pages/LandingPage.tsx` current landing page
- `src/components` shared UI components
- `src/store` Redux store setup

## Notes

- No custom frontend environment variables are currently consumed from source code.
- When feature pages are reintroduced, update `src/App.tsx` routing first.
- This workspace is intended to integrate with the Laravel backend in the sibling `backend` directory.
