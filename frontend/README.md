# SWMS Frontend

This directory contains the active React frontend for the Smart Water Management System.

## Available Portal Routes

- Admin login: `/admin/login`
- Consumer login: `/consumer/login`
- Consumer registration: `/consumer/register`
- Meter reader login: `/meter-reader/login`

## Main Areas

- `src/app/router` application routing
- `src/app/providers` top-level providers
- `src/modules` admin-facing feature modules
- `src/portals/consumer` consumer portal pages and layout
- `src/portals/meter-reader` meter-reader portal pages and layout
- `src/components` shared UI and layout primitives
- `src/store` Redux state setup

## Development

Install dependencies:

```sh
npm install
```

Start the local dev server:

```sh
npm run dev -- --host 127.0.0.1 --port 5173
```

Build for production:

```sh
npm run build
```

Run linting:

```sh
npm run lint
```

## Backend Integration

`vite.config.ts` proxies `/api` requests to `http://localhost:8000`, so the Laravel backend should be running during local development.

## Entry Points

- `src/main.tsx`
- `src/App.tsx`
- `src/app/router/index.tsx`
