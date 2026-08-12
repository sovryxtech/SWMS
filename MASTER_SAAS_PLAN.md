# SWMS Enterprise Multi-Tenant SaaS — Master Refactoring Plan

<div align="center">
  <p><strong>Coordinator's merged output of 9 analysis sub-agents (Repository, Database, Auth/RBAC, Backend, Frontend, API, Storage, Billing, Configuration)</strong></p>
  <p>Target: transform the existing single-tenant SWMS into a production-ready Enterprise Multi-Tenant SaaS — <strong>single project, single codebase, single domain, single login page</strong>.</p>
</div>

---

## 0. Executive Summary & Key Design Decisions

| Decision | Choice | Rationale |
| :--- | :--- | :--- |
| Tenancy model | **Row-level (shared schema)** — `organization_id` column on every operational table | Matches existing single-DB architecture; no microservices, no schema-per-tenant |
| Tenant anchor | Existing **`organizations` table** + already-scoped website tables | Already present; extend, don't rewrite |
| Tenant resolution | **Authenticated user's `organization_id`** (no subdomains) | Prompt mandates single domain, single login page |
| Enforcement | **Tenant Middleware + Eloquent Global Scope (`TenantScope`) + Policies** | Prompt: "Never manually filter" |
| Users | `users.organization_id` **nullable** — `null` = platform (`super_admin`), non-null = tenant staff/consumer | Sanctum tokens are global; keeps single login page |
| Roles | **Keep all 7 existing roles** (`super_admin, admin, billing_staff, meter_reader, technician, accountant, citizen`) | Prompt: do not rename, do not add |
| Number formats | Tenant prefixes (`bill_prefix`, `receipt_prefix`, etc.) stored per-org | Replaces hardcoded `BILL-` / `RCPT-` / `CNS-` |
| SMTP | Platform-managed from `.env` (`MAIL_*`) | Prompt: organizations cannot modify |
| Payment gateways | Platform-managed merchant credentials, one-time Super Admin config | Prompt: configured ONCE, shared, still linked to tenant per payment |
| Divergence from old `MULTI_TENANCY_ANALYSIS.md` | **Drop subdomain routing (Phase 3 of old doc)** | Replaced by auth-user-based tenant resolution |

---

## 1. Repository Graph

```
SWMS/                                    # Single repo, single codebase
├── app/                                 # Laravel backend (PHP 8.2)
│   ├── Enums/                           #   BillingStatus, ComplaintStatus, ConnectionType, PaymentMethod, UserRole (all unused in code)
│   ├── Helpers/                         #   Localization, NepaliDate, NepaliNumber (singletons)
│   ├── Http/
│   │   ├── Controllers/                 #   Controller.php (ApiResponse trait), Api/LocaleController, Auth/ForgotPasswordController, Notification/NotificationController
│   │   └── Middleware/                  #   SetLocale.php (ONLY middleware — no role/tenant middleware)
│   ├── Mail/                            #   6 queued Mailables (BillGenerated, PaymentConfirmation, PaymentVerification, LowStockAlert, ForgotPassword, SetPassword)
│   ├── Models/                          #   User, Notification, AuditLog
│   ├── Modules/                         #   14 feature modules (see §4)
│   ├── Providers/                       #   AppServiceProvider (binds nepali.date/number/localization)
│   ├── Services/                        #   RomanToNepali
│   └── Traits/                          #   ApiResponse, MaskEmail
├── bootstrap/                           # app.php (middleware+exceptions), providers.php
├── config/                              # app, auth, cache, cors, database, filesystems, logging, mail, queue, sanctum, services, session
├── database/
│   ├── migrations/                      # 32 files → 47 tables
│   └── seeders/                         # DatabaseSeeder, LocationSeeder, UserCredentialSeeder (+ inline org seed)
├── lang/                                # en/messages, ne/messages, ne/validation
├── public/                              # SPA build, sw.js (PWA), manifest.json, storage junction, favicon
├── resources/
│   ├── js/                              # React 19 SPA (239 files) — see §5
│   ├── css/                             # Tailwind v4
│   └── views/                           # app.blade.php (SPA shell) + 6 email blades
├── routes/                              # web.php (catch-all SPA), api.php (155 routes), console.php
├── storage/app/public/                  # uploads: consumer-documents/, employee-photos/, profile-photos/, portal/, inventory/
├── tests/                               # Feature/AuthLoginTest, ExampleTest
├── composer.json / package.json / vite.config.js / tsconfig.json
└── *.md                                 # README, USER_MANUAL, WORKFLOWS, TEST_CASES, DEPLOYMENT, DEPLOYMENT_CPANEL, MULTI_TENANCY_ANALYSIS, ANDROID_POS_APP
```

---

## 2. Folder Structure Graph

### Backend (`app/`) — 14 modules, modular-monolith, PSR-4 `App\Modules\*`

```
app/Modules/
├── Auth/            Controllers[AuthController, ConsumerRegistrationController] Requests[Login,Register] Resources[UserResource]
├── Billing/         Controllers[Bill, Payment] Models[Bill, Payment, Tariff] Requests[BillRequest] Resources[BillResource, PaymentResource]
├── CitizenPortal/   Controllers[CitizenPortalController]            (599-line controller, 16 methods)
├── Complaint/       Controllers[ComplaintController] Models[Complaint]
├── Consumer/        Controllers[ConsumerController] Models[Consumer, ConsumerDocument] Requests[ConsumerRequest] Resources[ConsumerResource]
├── Dashboard/       Controllers[DashboardController]
├── Employee/        Controllers[EmployeeController] Models[Employee, EmployeeDocument]
├── GIS/             Controllers[GISController] Models[GISLocation]
├── Inventory/       Controllers[Inventory, Asset] Models[Asset, InventoryItem, InventoryTransaction, MaintenanceRecord] Resources[Item, Transaction]
├── Location/        Controllers[LocationController] Models[Province, District, Palika, Ward] Services[LocationHelper]
├── MeterReader/     Controllers[MeterReaderController]              (670 lines; no Models — reuses MeterReading models)
├── MeterReading/    Controllers[MeterReading, Meters] Models[Meter, MeterReading]
├── Report/          Controllers[Report, ReportManage] Models[ReportHistory, SavedReport, ScheduledReport]
└── Settings/        Controllers[Settings, OrganizationWebsite] Models[Setting]
```

Module convention: `Controllers/`, `Models/`, `Requests/`, `Resources/`, `Services/`. **No module-level migrations/routes/providers** — all routes in `routes/api.php`, all migrations in root `database/migrations/`.

### Frontend (`resources/js/`)

```
resources/js/
├── main.tsx → App.tsx → app/providers/AppProviders.tsx → app/router/index.tsx (334-line route table)
├── api/client.ts                     # axios, Bearer token, X-Locale, 401 redirect
├── store/                            # Redux: index.ts + authSlice.ts (login/register/fetchProfile/logout)
├── i18n/                             # React Context, translations/en.ts + ne.ts (~2000 lines each)
├── components/                       # ui/(17 primitives), shared/(17), admin/, auth/, layout/, map/, payments/
├── hooks/, lib/, helpers/, data/, mocks/, constants/, types/, utils/, services/, css/
├── modules/                          # 13 feature modules: dashboard, consumers, billing, payments, meter-reading,
│                                     #   complaints, inventory, employees, reports, settings, gis, roles-permissions, locations
├── pages/                            # public: LandingPage, NoticesPage, DownloadsPage, WaterSchedulePage, auth pages
├── layouts/                          # AuthLayout, DashboardLayout (admin), ConsumerLayout(orphan)
└── portals/                          # admin/(1), consumer/(20), meter-reader/(32)  ← per-role shells
```

---

## 3. Dependency Graph

### PHP (composer.json)
- **Prod:** `laravel/framework ^12` (v12.61.0), `laravel/sanctum ^4.3`, `laravel/tinker ^2.10`
- **Dev:** faker, pail, pint, sail, collision, phpunit ^11.5
- **Not present (noted for later phases):** no PDF lib, no Excel lib, no tenancy package, no payment SDKs, no SMS provider

### JS (package.json)
- React 19, Redux Toolkit 2.12, react-router-dom 7, axios, recharts, leaflet + react-leaflet, idb, jsbarcode, qrcode, lucide-react, clsx/cva/tailwind-merge
- Dev: Vite 7, Tailwind 4, TypeScript 5.7, laravel-vite-plugin

### Runtime config
- **DB:** MySQL (cPanel) / SQLite (test) / PostgreSQL available
- **Cache:** database store; **Queue:** database; **Session:** database
- **Sanctum:** stateless bearer tokens, `expiration = null`, no abilities, no refresh
- **Mail:** SMTP from env (Gmail configured); **CORS:** `api/*`, origins `*`, no credentials
- **Env keys:** APP_*, DB_*, MAIL_*, SESSION_*, QUEUE_*, CACHE_*, FILESYSTEM_DISK, SANCTUM_STATEFUL_DOMAINS, AWS_* (unused). **No gateway secrets, no SMS keys exist.**

---

## 4. Backend Architecture Graph

```
Request → routes/api.php → Controller (extends base Controller using ApiResponse trait)
         → Eloquent Model → DB
         → side effects inline: Mail::queue(...), NotificationController::sendToConsumer/sendToUser (static)
```

- **18 module controllers** + 4 app-level controllers; **26 Eloquent models**.
- **No Jobs/Events/Listeners/Observers/Commands exist.** `routes/console.php` has only `inspire`. No `Schedule`.
- **Service layer: only 2 classes** (`RomanToNepali`, `LocationHelper`). Codebase is **controller-heavy** — business logic inline in controllers (billing engine, payment distribution, offline sync, user provisioning).
- **Response contract** (`app/Traits/ApiResponse.php`):
  - `success($data, $msg, $code)` → `{success:true, message, data}`
  - `error($msg, $code, $errors?)` → `{success:false, message[, errors]}`
  - `paginatedSuccess($paginator)` → `{success:true, message, data:[...], meta:{current_page,last_page,per_page,total,from,to}}`
  - **Inconsistencies to fix:** `PaymentController` uses raw `response()->json` without `success` flag; `PaymentResource::collection()->response()` uses Laravel default paginator shape.
- **Enums exist but unused** — raw strings everywhere (`$user->role === 'citizen'`, statuses).
- **Orphan scaffolding:** `tariff_slabs`, `organization_settings`, `audit_logs` (never written), `gis_locations` (unused), `scheduled_reports` (no runner).

---

## 5. Frontend Architecture Graph

```
Redux Provider → I18nProvider → InitAuth(fetchProfile) → BrowserRouter
  ├── Public pages (/ , /notices, /downloads, /water-schedule)
  ├── AuthLayout (/admin/login, /meter-reader/login, /consumer/login, /forgot-password, /reset-password)
  ├── RoleRoute allowedRoles=[citizen]  → ConsumerPortalLayout → 16 consumer pages
  ├── RoleRoute allowedRoles=[meter_reader] → MeterReaderLayout  → 21 meter-reader pages (+ PWA offline)
  └── RoleRoute allowedRoles=[admin roles] → DashboardLayout     → ~40 admin pages across 13 modules
```

- **Eager imports — zero lazy loading.**
- **State:** Redux `auth` slice only; **one React context** (I18n). No TenantContext.
- **API layer:** single axios instance, `Bearer` from session/localStorage, unwrap `res.data?.data ?? res.data`; endpoints centralized in `services/endpoints.ts` (164 lines).
- **Role→portal redirect:** `getPortalForRole()` / `getRedirectPath()` in `mocks/mockAuth.ts`; guard `RoleRoute.tsx`; roles in `utils/roles.ts` (`ADMIN_ROLES`, `METER_READER_ROLES`, `CONSUMER_ROLES`).
- **i18n:** en/ne dictionaries, `swms_locale` localStorage, `X-Locale` header.
- **Printing/PDF:** client-side `window.print()` (bills, receipts, reports). No server PDF.

---

## 6. Database ER Diagram (textual, 47 tables)

```
organizations (TENANT ROOT) ──┬── organization_settings, homepage_settings, contact_settings,
│                             │   footer_settings, seo_settings, notices, water_schedules,
│                             │   quick_services, downloads, payment_providers   [ALREADY org-scoped]
│
├── users (NO org_id today) ──┬── employees (user_id FK) ── employee_documents
│                            ├── employee_documents
│                            └── meter_reader_sync_log (user_id UNIQUE)
│
├── consumers (NO org_id) ──┬── meters (consumer_id FK CASCADE) ── meter_readings (meter/consumer/reader FK)
│                           ├── meter_readings (reader_id → users)
│                           ├── bills (consumer, meter, meter_reading, tariff, generated_by, paid_by)
│                           ├── payments (bill FK CASCADE, consumer FK, collected_by → users)
│                           ├── complaints (consumer FK, assigned_to, created_by → users)
│                           ├── consumer_documents (consumer_id)
│                           └── gis_locations (morphable locatable)
│
├── tariffs ── tariff_slabs (tariff_id FK)      [no org_id]
├── inventory_items ── inventory_transactions (item FK, performed_by → users)   [no org_id]
├── assets ── maintenance_records (asset FK, performed_by → users)              [no org_id]
├── notifications (user_id, consumer_id FKs)                                    [no org_id]
├── report_history / saved_reports / scheduled_reports (user_id FKs)            [no org_id]
├── audit_logs (user_id FK)                                                     [no org_id]

GLOBAL (no tenant):
├── password_reset_tokens, sessions, personal_access_tokens, jobs, job_batches,
│   failed_jobs, cache, cache_locks, migrations
└── provinces → districts → palikas → wards      (Nepal reference data; NO FK on consumer/meter/location cols)

NEW (global, platform): plans, plan_features, subscriptions, platform_settings, platform_payment_gateways, announcements
```

**Key unique constraints (all must become composite `(organization_id, ...)`):**
`users.email`, `consumers.consumer_code`, `meters.meter_number`, `bills.bill_number`, `payments.receipt_number`, `complaints.ticket_number`, `assets.asset_code`, `inventory_items.item_code`, `inventory_transactions.transaction_number`, `employees.employee_code`, `settings.key`.

**Soft deletes:** consumers, meters, bills, complaints, assets, inventory_items, employees.

---

## 7. Authentication Graph (current)

```
POST /api/auth/login  → AuthController::login  → Hash::check → is_active check → createToken('auth-token')
                                                        ↓
                                              { user: UserResource, token: "1|..." }   (Sanctum, never expires, abilities [*])
GET  /api/auth/profile → AuthController::profile
POST /api/auth/logout  → currentAccessToken()->delete()
POST /api/auth/register → AuthController::register   ⚠ allows self-register as any staff role
POST /api/register-consumer → creates Consumer(status=pending), NO user account
POST /api/auth/forgot-password|reset-password|verify-reset-token → ForgotPasswordController
      (auto-provisions citizen User from Consumer email on demand)

Frontend: login thunk → getPortalForRole(role) → navigate(getRedirectPath(role))
          RoleRoute guards: ADMIN_ROLES, METER_READER_ROLES, CONSUMER_ROLES
```

### Target SaaS Authentication Flow (single login page)

```
Single Login Page  (email + password)
  → POST /api/auth/login
  → resolve user.organization_id (null = platform)
  → resolve user.role
  → token claims carry org_id (user resource adds organization_id)
  → frontend redirect:
      super_admin            → /platform           (new Super Admin portal)
      admin & staff          → /dashboard          (Office Admin portal)
      meter_reader           → /meter-reader
      citizen                → /consumer/dashboard
  → Tenant Middleware binds current tenant for all subsequent /api/* calls
```

---

## 8. RBAC Graph (current → target)

| Current enforcement | Files |
| :--- | :--- |
| Manual role checks (only 4 modules) | `BillController` (scopeByUserRole, userCanViewConsumer, destroy admin-only), `ConsumerController` (show citizen-gated), `EmployeeController` (reject citizen), `CitizenPortalController` (notify staff roles) |
| Email-string citizen ownership (16 spots) | `CitizenPortalController`, `BillController`, `ConsumerController`, `NotificationController` — `Consumer::where('email', $user->email)` |
| Ward-scoped meter readers | `MeterReaderController::getReaderScope` → `Employee.work_ward_no` |
| Frontend-only guards | `RoleRoute.tsx`, `getRedirectPath` |

**Critical gaps:** `PaymentController` and `ComplaintController` have **zero role checks**; most admin CRUD endpoints (consumers, meters, inventory, settings, reports, GIS) have none; no Policies/Gates exist; register endpoint allows staff self-registration.

### Target RBAC
- Introduce `app/Policies/` for object-level authz (ConsumerPolicy, BillPolicy, PaymentPolicy, ComplaintPolicy, MeterPolicy, InventoryPolicy, TariffPolicy, OrganizationPolicy) — **authorization WITHOUT manual filtering**, per prompt.
- Keep role strings as the source of truth; add a `Permission` map (role → module actions) as a lightweight config array (or `roles_permissions` table) only if needed; do not add a heavy permission package.
- Enforce on the existing blank-spot controllers (payments, complaints) using the new policies.

---

## 9. Tenant Isolation Graph (target)

```
Request (Bearer token)
   │  auth:sanctum
   ▼
TenantMiddleware  (NEW: app/Http/Middleware/ResolveTenant.php, registered on api group)
   │  reads auth()->user()->organization_id
   │  skips if user is platform (super_admin, org_id null) or route is public/platform
   │  binds app()->instance('current_tenant', $org)  + request()->merge(['organization_id' => ...])
   ▼
Controllers
   │  TenantScope (Eloquent Global Scope) auto-applied to every model implementing BelongsToTenant trait
   │  ⇒ SELECT * FROM consumers WHERE organization_id = ?   (never manually filtered)
   ▼
Policies (object-level: entity.organization_id === current tenant)
```

- **Trait `BelongsToTenant`** on models → boots `TenantScope` (scope by `organization_id`) + helper `tenant()` relationship.
- **Public/platform routes exempt:** auth login, register-consumer, citizen lookup, portal/public, locale, platform admin endpoints.
- Citizen portal: `Consumer::where('organization_id', tenant)->where('email', user.email)` — fixes the current email-coincidence gap.

---

## 10. API Graph

**155 routes total:** 14 public, 141 `auth:sanctum`. Single blanket auth group; **no role middleware, no tenant middleware.**

| Module | Key endpoints (all `/api/...`) |
| :--- | :--- |
| auth | login, register, logout, profile (GET/PUT), forgot/reset/verify-reset-token |
| citizen | lookup, bills, complaints (public) + dashboard, connection, bills, payments, complaints, profile (auth) |
| dashboard | summary, monthly-revenue, recent-bills, collection-efficiency |
| consumers | apiResource + stats, verification-stats, consumers-search, verify, reject, verify-link, `{id}/location` |
| bills | apiResource (-store/-update) + stats, bills-overdue, bills/generate |
| payments | index, stats, process, verify, reject, request-info |
| meters | apiResource + stats |
| meter-readings | index, store, sync |
| meter-reader | dashboard, consumers, pending-count, tasks, sync-status, sync-readings, offline-consumers, offline-status, last-sync, offline-sync |
| complaints | apiResource + stats, assign, resolve, close |
| employees | index, store, show, update, destroy, stats |
| inventory | apiResource + categories, stats, transactions, stock-in, stock-out; assets apiResource |
| gis | map-data |
| reports | 12 builders + history/saved/scheduled CRUD |
| settings | apiResource + key/{key} GET/PUT |
| portal-management | org profile, single sections (homepage/contact/footer/seo), collections (notices/water-schedules/quick-services/downloads/payment-providers), upload |
| locations | provinces, districts, palikas, wards |
| locale | set, translations, transliterate, suggest |
| notifications | index, unread-count, mark-read, mark-all-read, destroy |

**Workflow dependency chain (meter reading → bill → payment):**
`login` → `offline-consumers` (download) → `meter-readings` (store) → `bills/generate` → `payments/process` → `meter-reader/offline-sync` (bulk upload).

**Tenant-aware API plan:** every authenticated endpoint group above gets auto-scoped by TenantScope at the model layer — controllers need **no query changes** for isolation. Only tenant-resolution needs adding; platform endpoints (`organizations`, `plans`, `subscriptions`, `platform-settings`) get a `platform` prefix and super-admin-only policy.

---

## 11. Billing Graph

```
Meter reading saved → Admin/reader triggers POST /bills/generate
   │
   ├─ consumer → active meter → latest MeterReading (previous = meter.current_reading fallback)
   ├─ tariff = Tariff::active()->effective()->byConnectionType(connection_type)
   │     fallback hardcoded: min_charge=200, rate_per_unit=8, service_charge=50, penalty_rate=0
   ├─ consumption = max(0, current − previous)
   ├─ usageCharge = consumption > 0 ? max(min_charge, consumption × rate) : min_charge
   ├─ total = usageCharge + service_charge
   ├─ tax  = billing.taxes  → {name, percent} → total × %/100      [GLOBAL settings today]
   ├─ penalty = billing.penalty → {enabled, grace_days, rate} on overdue unpaid bills  [GLOBAL today]
   ├─ total_amount = usage + service + tax + penalty
   ├─ bill_number = 'BILL-' + Str::random(10)   [hardcoded → must become tenant bill_prefix]
   ├─ create Bill (status=unpaid) → queue BillGeneratedMail → NotificationController::sendToConsumer
   └─ return BillResource (201)
```

**Target changes:**
- `tariffs` and `tariff_slabs` get `organization_id`; tariff lookup scoped per tenant (TenantScope).
- `billing.taxes`, `billing.penalty`, `billing.defaults`, `billing.tariffs`, `payment.qr` become **per-tenant** (org-scoped settings).
- Bill numbering uses tenant `bill_prefix`; receipt numbering uses tenant `receipt_prefix`; consumer numbering uses tenant `consumer_number_prefix`.
- Invoice/receipt templates, QR/barcode, footer/terms come from tenant office settings.

---

## 12. Payment Flow Graph

```
POST /payments/process
   │  validate: bill_id, amount, payment_method (cash,qr,esewa,khalti,fonepay,bank_transfer,cheque)
   │  receipt_number = 'RCPT-' + year + '-' + padded(Payment::max(id)+1)   [hardcoded → tenant receipt_prefix]
   │  create Payment (payment_status = 'verified' directly)
   │  recompute bill paid/due/status (paid | partial)
   │  if excess > 0 → distribute to older unpaid bills (oldest due first)
   │  queue PaymentConfirmationMail → notify consumer
   ▼
verify / reject / requestInfo → recompute bill amounts → emails + notifications
```

**Citizen side:** `POST /citizen/payments` creates `payment_status=pending`, admin verifies via `verify`.

**Target changes:**
- Payment gateway credentials are **platform-managed** (new `platform_payment_gateways` table, Super Admin only). Tenants enable/disable which methods appear (existing `payment_providers.enabled` per org) but cannot edit secrets.
- Each payment record stays tenant-scoped via `organization_id`.
- Receipt numbers per-tenant.

---

## 13. Storage Graph

All uploads use `->store($dir, 'public')` → `storage/app/public/<dir>/...` (served via `public/storage` junction).

| File type | Dir | Stored as | Written by |
| :--- | :--- | :--- | :--- |
| Consumer KYC docs | `consumer-documents/` | relative path | `ConsumerController::handleDocuments`, `ConsumerRegistrationController` |
| Consumer profile photo | `profile-photos/` | relative path | same two controllers |
| Employee docs | `employee-documents/` | relative path | `EmployeeController` |
| User/employee photos | `employee-photos/` | relative path | `EmployeeController`, `AuthController::updateProfile` |
| Portal files (logo, favicon, banners, notices, downloads, provider logos, OG) | `portal/` | **absolute** `/storage/portal/...` | `OrganizationWebsiteController` |
| Meter images | — | base64 data-URI in `meter_readings.meter_image` | meter-reader flow |

**Tenant Storage Plan (target):**
```
storage/app/public/tenants/{organization_id}/
  ├── consumer-documents/
  ├── profile-photos/
  ├── employee-documents/
  ├── employee-photos/
  └── portal/
```
- 13 upload call sites updated to `tenants/{orgId}/<dir>`.
- **Canonical form fix:** store relative paths everywhere; build URLs via `asset('storage/...')`.
- Optionally move KYC/employee docs to private disk + authenticated download routes.
- Platform-owned assets (default favicon/logo, landing assets, `sw.js`, `manifest.json`) stay in `public/`.
- **No server-side PDF exists** — printing is `window.print()`. Defer server PDF to later phase (needs new dependency `barryvdh/laravel-dompdf` if required).

---

## 14. Configuration Graph

### Platform (global) — Super Admin only
| Item | Source today | Target |
| :--- | :--- | :--- |
| SMTP | `.env` MAIL_* | stays `.env` (platform) — new `platform_settings` copy optional |
| App/DB/queue/cache/sanctum | `.env` | unchanged |
| **Payment gateway merchant creds** | none today | new `platform_payment_gateways` (merchant_id/code/api_key/secret/webhook/callback/success/failure/env sandbox|production) |

### Tenant (per-organization)
| Item | Source today | Target |
| :--- | :--- | :--- |
| Office name, logo, seal, signature | `organizations` (has name/logo; **no seal/signature**) | add `seal_path`, `signature_path`; add office_code, province/district/municipality/ward, timezone, fiscal_year |
| Office contact/address/phone/email/website | `organizations` + `contact_settings` | keep |
| Language / currency | `APP_LOCALE` global | tenant `organization_settings.language`, `currency` |
| Bill/Receipt/Consumer prefixes, invoice/receipt footer, terms | hardcoded (`BILL-`,`RCPT-`,`CNS-`) | `organization_settings` |
| Brand colors | `organizations.theme_color/secondary_color` | keep |
| Billing config (taxes, penalty, defaults, tariffs, QR) | global `settings` rows | per-tenant settings |
| Offline download-all toggle | global `settings` (`offline.download_all_consumers`) | per-tenant |
| Tariffs | global `tariffs` | `tariffs.organization_id` |
| Payment methods enabled | `payment_providers.enabled` | keep (secrets stay platform-level) |

**Settings migration strategy:** add nullable `organization_id` to `settings` (null = platform). Better: use the **already-existing `organization_settings` table** (`organization_id, key, value json`, unique pair) for tenant config; keep `settings` for platform-level defaults. Add `settings('key', $default)` helper + `SettingRepository` with caching (per-tenant cache tags), replacing the 3 direct `Setting::where(...)` reads (BillController:189,199; MeterReaderController:408).

**No feature-flag system exists** → add `platform_modules` per-org toggle table (Phase 11) if module toggling is required.

---

## 15. Module Dependency Graph

```
                    ┌─────────────────────────┐
                    │  Consumer (base entity)  │◄──── meters/meter_readings/bills/payments/complaints
                    └────────────┬────────────┘
        ┌──────────────┬─────────┼─────────┬──────────────┐
        ▼              ▼         ▼         ▼              ▼
  MeterReading      Billing   Complaint  Inventory       Settings
   (meters,      (bills,pay,   (uses     (assets, items,  (Setting model
    readings)     tariffs)     Consumer)  transactions)   consumed by Billing +
                                                          MeterReader)
        │              │
        └──────►  MeterReader  ──► reuses MeterReading models + Employee(ward) + Settings(offline.*)
                    CitizenPortal ──► Consumer, Bill, Payment, Complaint, Notification (email-match scoping)
                          Auth ──► User, Consumer (register-consumer), Mail, Notification
                     Notification (app-level static service) ◄── Billing, Inventory, CitizenPortal, Auth
```

Cross-cutting facts: no module providers; direct cross-module imports; static `NotificationController::sendTo*` acts as the notification service; enums defined but unused; `Tariff` ignores `tariff_slabs`.

---

## 16. Feature Mapping Report

| Feature | Backend module | Frontend (resources/js) | Endpoints |
| :--- | :--- | :--- | :--- |
| Auth / RBAC | Auth, app/Models/User | store/authSlice, components/auth, 3 portal login pages, utils/roles | /auth/* |
| Consumers | Consumer | modules/consumers/pages (5) | /consumers* |
| Meter management | MeterReading | modules/meter-reading/pages (4) | /meters* |
| Meter reading (field) | MeterReader, MeterReading | portals/meter-reader/pages (21) | /meter-reader/*, /meter-readings* |
| Billing | Billing | modules/billing/pages (3) | /bills*, /bills/generate |
| Payments | Billing | modules/payments/pages (6) + consumer | /payments* |
| Complaints | Complaint | modules/complaints/pages (2) + consumer + meter-reader | /complaints* |
| Inventory | Inventory | modules/inventory/pages (8) | /inventory*, /assets* |
| Employees | Employee | modules/employees/pages (4) | /employees* |
| Reports | Report | modules/reports/pages (7) | /reports/* |
| Settings/Config | Settings | modules/settings/pages (3) | /settings*, /portal-management* |
| GIS | GIS | modules/gis/pages (2), components/map | /map-data, /consumers/{id}/location |
| Dashboard | Dashboard | modules/dashboard/pages (1) | /dashboard/* |
| Citizen self-service | CitizenPortal | portals/consumer/pages (16) | /citizen/* |
| Public website | Settings/OrganizationWebsite | pages/LandingPage + 3 | /portal/public, /portal-management/* |
| Notifications | app/Http/Notification | pages/notifications + header bells | /notifications* |
| Offline/PWA | MeterReader | portals/meter-reader (hooks, sw.js) | /meter-reader/offline-* |
| i18n | LocaleController, Helpers | i18n/* | /locale/* |
| **NEW: Super Admin SaaS** | (new module) | (new portal) | /organizations, /plans, /subscriptions, /platform-settings, /platform-payment-gateways, /announcements, /platform/audit-logs |

---

## 17. Files Requiring Modification

### New files (backend)
```
app/Models/Concerns/BelongsToTenant.php        # trait: boots TenantScope, tenant() relation
app/Models/Scopes/TenantScope.php              # global scope by organization_id
app/Http/Middleware/ResolveTenant.php          # tenant context middleware (api group)
app/Http/Middleware/EnsurePlatformAccess.php   # super_admin-only for platform routes
app/Modules/Settings/Services/SettingService.php  # tenant-aware settings() helper + cache
app/Modules/Organization/...                    # NEW module: Organization, Plan, Subscription, PlatformSetting, PlatformPaymentGateway, Announcement models+controllers
app/Policies/ConsumerPolicy.php, BillPolicy.php, PaymentPolicy.php, ComplaintPolicy.php,
app/Policies/MeterPolicy.php, TariffPolicy.php, InventoryItemPolicy.php, OrganizationPolicy.php
app/Enums/OrganizationStatus.php, SubscriptionStatus.php, PlanInterval.php   (optional)
```

### New migrations
```
1_add_organization_id_to_users (+ index, nullable)
2_add_organization_id_to_operational_tables    # consumers, meters, meter_readings, tariffs, tariff_slabs,
                                               # bills, payments, complaints, inventory_items,
                                               # inventory_transactions, assets, maintenance_records,
                                               # employees, employee_documents, consumer_documents,
                                               # notifications, gis_locations, audit_logs, report_history,
                                               # saved_reports, scheduled_reports, meter_reader_sync_log, settings
3_rekey_uniques_composite                      # (organization_id, email|codes|numbers) — drop old unique, add composite
4_add_org_seal_signature_columns_to_organizations
5_add_office_config_columns_to_organizations   # office_code, province_id, district_id, palika_id, ward_no,
                                               # timezone, fiscal_year_start/end, currency, language, bill_prefix,
                                               # receipt_prefix, consumer_number_prefix, invoice_footer, receipt_footer, terms
6_create_plans_tables                          # plans, plan_features, subscriptions
7_create_platform_settings_table
8_create_platform_payment_gateways_table
9_create_announcements_table
10_seed_platform_defaults + migrate_existing_data_to_default_tenant
```

### Modified files (backend) — representative
```
app/Models/User.php                     # + organization_id fillable/cast/relation; role helper cleanup
app/Modules/Consumer/Models/Consumer.php, MeterReading/Models/{Meter,MeterReading}.php,
  Billing/Models/{Bill,Payment,Tariff}.php, Complaint/Models/Complaint.php,
  Inventory/Models/{Asset,InventoryItem,InventoryTransaction,MaintenanceRecord}.php,
  Employee/Models/{Employee,EmployeeDocument}.php, Models/{Notification,AuditLog}.php,
  Report/Models/*.php, Settings/Models/Setting.php, GIS/Models/GISLocation.php
  → each uses BelongsToTenant (unless platform model)
app/Modules/Billing/Controllers/BillController.php    # tenant prefix, org-scoped tariff + settings, policy calls
app/Modules/Billing/Controllers/PaymentController.php # tenant receipt_prefix, policy calls, fix response envelope
app/Modules/Auth/Controllers/AuthController.php       # login returns organization_id; register restricts role
app/Modules/Auth/Controllers/ConsumerRegistrationController.php  # set organization_id on Consumer
app/Modules/Auth/Requests/RegisterRequest.php         # remove staff-role self-registration
app/Modules/Consumer/Controllers/ConsumerController.php   # citizen ownership via org+email; policies
app/Modules/MeterReader/Controllers/MeterReaderController.php  # settings via service; org scope naturally via model
app/Modules/Settings/Controllers/{SettingsController,OrganizationWebsiteController}.php  # org-scoped settings, org-aware website, tenant upload paths
app/Modules/Employee/Controllers/EmployeeController.php   # org scoping, policies
app/Modules/Complaint/Controllers/ComplaintController.php # add policies (currently zero role checks)
app/Http/Controllers/Notification/NotificationController.php  # org-aware query
app/Modules/Report/Controllers/ReportController.php     # org scope via models
app/Http/Controllers/Controller.php or Traits/ApiResponse.php  # (optional) normalize response envelope
bootstrap/app.php                    # register ResolveTenant + EnsurePlatformAccess middleware
config/services.php                  # optional platform gateway placeholders
routes/api.php                       # platform/org route group + tenant middleware wiring
database/seeders/DatabaseSeeder.php  # seed default tenant, plans, tariffs
```

### Modified files (frontend)
```
resources/js/api/client.ts                     # attach organization context header if needed
resources/js/store/authSlice.ts                # store organization_id + org name; single-login redirect logic
resources/js/mocks/mockAuth.ts                 # extend getRedirectPath for super_admin → /platform
resources/js/utils/roles.ts                    # add SUPER_ADMIN role constant
resources/js/app/router/index.tsx              # add /platform/* (Super Admin) route tree; consolidate to one login page
resources/js/components/auth/PortalLoginForm.tsx  # single-login navigation (remove 3-way login pages or keep paths as aliases)
resources/js/layouts/...                       # optional org name/branding in headers from context
resources/js/services/endpoints.ts             # add /organizations, /plans, /subscriptions, /platform-*
resources/js/modules/organizations/...         # NEW Super Admin pages: Organizations, Plans, Subscriptions,
                                               #   Announcements, Platform Settings, Payment Gateways, Audit Logs
resources/js/modules/settings/pages/BillingConfigPage.tsx  # tenant billing config
resources/js/constants/navigation.ts           # add Super Admin nav (gated by role)
resources/js/portals/admin/pages/AdminLoginPage.tsx etc.  # deprecate to single /login
```

---

## 18. Risk Assessment

| # | Risk | Severity | Mitigation |
| :- | :--- | :--- | :--- |
| 1 | **Unique constraint collision** on migration (email, codes, numbers across tenants) | **High** | Composite uniques `(organization_id, col)`; backfill default tenant first; run on staging |
| 2 | **users table global** (Sanctum tokens, reader_id/created_by/collected_by/assigned_to/generated_by/paid_by/performed_by refs) | **High** | Keep users global; scope by `organization_id`; enforce via TenantScope on operational models; super_admin org_id=null |
| 3 | **Citizen ownership by email coincidence** breaks under multi-org | High | Add `consumers.user_id` (optional) + scope lookups by org+email; data backfill |
| 4 | Cross-tenant leakage via queries written before scoping | High | Global Scope means zero manual filtering; add integration tests that assert isolation |
| 5 | Queue/cache/session global (jobs touch tenant data) | Medium | Jobs receive `organization_id` in payload; queued mailables carry tenant context for `tenant/` paths |
| 6 | Portal CMS `organizationId()` auto-creates orgs | Medium | Gate behind Super Admin; require explicit org selection/creation |
| 7 | 155 API routes, 47 tables — migration surface | Medium | Phased (15 phases, each compiles + tests green); no big-bang rewrite |
| 8 | Response envelope inconsistency | Medium | Normalize only in touch-point phases; document contract |
| 9 | `register-consumer` public endpoint must pick tenant | Medium | Add `organization_id` to request or resolve via config default for now; public consumers apply to a chosen org |
| 10 | Storage path changes break existing uploads | Low | Migration of files + path columns; keep backward-compatible URL builder |
| 11 | Scheduled reports/audit logs non-functional today | Low | Leave as-is; only scope by tenant when wired |
| 12 | Single login page deprecation touches 3 portals + redirects | Medium | Keep old paths as aliases redirecting to `/login`; update RoleRoute defaults |

---

## 19. Incremental Refactoring Plan

Each phase below **compiles and passes existing tests** before the next begins. No big-bang rewrite.

### Phase A — Tenant Foundation (backend)
1. Add `BelongsToTenant` trait + `TenantScope`.
2. Migrations: `organization_id` on all operational tables + composite uniques + org columns (seal/signature/office config) + new platform tables.
3. `ResolveTenant` middleware (registered on api group) + `EnsurePlatformAccess`.
4. Data backfill: seed default organization ("Soveryx Tech Pvt. Ltd." / SWMS), assign `organization_id=1` to all existing rows.
5. `users.organization_id` (null for super_admin); login response includes organization + organization_id.
6. Run full test suite; add isolation smoke test.

### Phase B — Authentication & Single Login
1. Harden `register` (no staff self-signup); add `consumers.user_id`.
2. Frontend: single `/login` page; super_admin redirect → `/platform`; old login paths become redirects.
3. Auth slice stores organization context; API client sends tenant header.

### Phase C — Tenant-Aware Settings & Billing Config
1. `SettingService`/`settings()` helper + caching; wire `organization_settings`.
2. Bill/Payment controllers use tenant prefixes + org-scoped tariffs/settings.
3. Tariff CRUD per org (admin portal billing config page already exists — wire to tenant data).

### Phase D — Policies & Authorization Hardening
1. Add Policies; attach to blank-spot controllers (payments, complaints) and existing ones.
2. Fix PaymentController response envelope.

### Phase E — Super Admin Portal
1. New `Organization` module + `Platform*` models/controllers + routes.
2. Frontend `/platform/*`: Organizations CRUD, Plans, Subscriptions, Announcements, Platform Settings, Payment Gateways, Audit Logs.
3. Org onboarding wizard (create org, seed default admin, defaults).

### Phase F — Tenant-Aware Public Website
1. `OrganizationWebsiteController` uses resolved tenant (no auto-create).
2. Storage paths → `tenants/{orgId}/...` (13 call sites) + canonical relative-path URLs.
3. Landing page: platform marketing + org public portal selection.

### Phase G — Testing & Hardening
1. Full integration test suite: tenant isolation matrix (A sees only A), role matrix, billing golden tests.
2. Performance: per-tenant indexes, cached settings.

---

## 20. Ordered Implementation Roadmap

| # | Phase | Effort (est.) | Deliverable / Exit criteria |
| :- | :--- | :- | :--- |
| 1 | **Repository Analysis** | ✅ done | §1–§16 of this document |
| 2 | **Tenant Foundation** (DB + trait + middleware + backfill) | 1–2 days | Migrations apply cleanly; isolation smoke test passes |
| 3 | **Authentication & RBAC foundations** | 1 day | Single login page; super_admin → /platform; policies on payments/complaints |
| 4 | **Database migration & backfill** | 1 day | Composite uniques; default-tenant data intact |
| 5 | **Tenant middleware + global scope** | 0.5 day | Every operational query auto-scoped |
| 6 | **Backend refactor** (billing prefixes, settings service, controllers, response contract) | 2–3 days | `php artisan test` green; billing golden tests pass |
| 7 | **Frontend refactor** (single login, org context, route guards) | 2 days | All portals work with new login |
| 8 | **Billing configuration per tenant** | 1–2 days | Tariff + tax/penalty config per org |
| 9 | **Office configuration per tenant** (branding, prefixes, seal/signature, templates) | 1–2 days | Organization settings page complete |
| 10 | **Payment integration** (platform gateway config, sandbox/prod) | 2–3 days | Gateway credentials platform-managed; per-org enablement |
| 11 | **Platform settings** (SMTP, gateway, module toggles) | 1 day | Super Admin platform settings page |
| 12 | **Super Admin portal** (organizations, plans, subscriptions, announcements, audit, backups, logs, monitoring) | 3–5 days | Full `/platform` portal |
| 13 | **SaaS landing website** | 1–2 days | Platform landing + org portal selection |
| 14 | **Testing** (isolation matrix, RBAC matrix, E2E) | 2–3 days | QA sign-off |
| 15 | **Performance optimization** (indexes, caching, lazy-load frontend routes) | 1–2 days | Lighthouse + API latency budget |

**Total estimate: ~3–4 weeks, single engineer.**

---

<div align="center">
  <p><strong>Coordinator sign-off:</strong> All graphs validated against the actual codebase (14 modules, 155 routes, 47 tables, 239 frontend files). No rewrite — the plan is fully incremental, backward compatible, and keeps SWMS a single project, single codebase, single domain, single login page.</p>
  <p>Proceed to Phase 2 (Tenant Foundation) only after approval.</p>
</div>
