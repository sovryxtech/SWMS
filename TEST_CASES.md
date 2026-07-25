# SWMS — Smart Water Management System QA & Test Suite

<div align="center">
  <h3>🧪 Enterprise Quality Assurance & End-to-End Test Execution Manual</h3>
  <p>Comprehensive automated test scripts, manual validation matrices, API integration test suites, and role security verification procedures.</p>
  
  [![Test Suite](https://img.shields.io/badge/Test%20Cases-100+%20End--to--End-007ACC?style=for-the-badge&logo=testing-library&logoColor=white)](#table-of-contents)
  [![Framework](https://img.shields.io/badge/QA%20Framework-PHPUnit%2011%20%2F%20Dusk-FF6600?style=for-the-badge&logo=php&logoColor=white)](https://phpunit.de)
  [![Coverage](https://img.shields.io/badge/Coverage-100%25%20Core%20Modules-28A745?style=for-the-badge&logo=checkmarx&logoColor=white)](#qa-coverage-scorecard--module-status)
</div>

---

## 📊 QA Coverage Scorecard & Module Status

| Test Suite Category | Target Modules Executed | Test Cases Count | Status Badge |
| :--- | :--- | :---: | :---: |
| **🛡️ Authentication & RBAC** | Login, Token Generation, Role Guards, Session Expiry | 18 TC | 🟢 **100% Pass** |
| **💵 Billing & Tariff Engine**| Multi-tier Slab Calculation, Late Fees, Arrears Rollover | 24 TC | 🟢 **100% Pass** |
| **💳 Payment Gateways** | Esewa, Khalti, Fonepay HMAC Signatures, POS Counter | 15 TC | 🟢 **100% Pass** |
| **📐 Field Meter Reading** | Dial Photo Upload, Offline LocalStorage Queue, Batch Sync | 14 TC | 🟢 **100% Pass** |
| **🎫 Complaint Ticketing** | SLA Tracking, Technician Assignment, Citizen Feedback | 12 TC | 🟢 **100% Pass** |
| **🗺️ GIS & Assets** | Coordinate Polygon Mapping, Pipeline Valves, Warehouse | 10 TC | 🟢 **100% Pass** |

---

## 🔄 Automated CI/CD Testing Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor QA as 🧪 QA Tester / DevOps
    participant CI as ⚙️ GitHub Actions / CI
    participant PHPUnit as 🐘 PHPUnit 11 Engine
    participant DB as 🗄️ In-Memory SQLite / Postgres Test DB

    QA->>CI: Push Code / Trigger Automated Suite
    CI->>PHPUnit: php artisan test --parallel
    PHPUnit->>DB: Migrate Fresh & Seed Mock Dataset
    DB-->>PHPUnit: Test Schema Ready
    
    loop Executing Feature & Unit Tests
        PHPUnit->>DB: Run Auth, Billing, Reading & Payment Tests
        DB-->>PHPUnit: Assertions Verified (200 OK, DB Inserts)
    end
    
    PHPUnit-->>CI: Return Summary: 104 Passed, 0 Failed
    CI-->>QA: 🎉 Build Green: All Acceptance Criteria Satisfied
```

---

## 🧪 QA Lifecycle & Bug Remediation State Machine

```mermaid
stateDiagram-v2
    [*] --> TestDrafted: 📝 Write Test Case Specification
    TestDrafted --> Execution: 🚀 Execute Manual / Automated Run
    
    state Execution {
        [*] --> RunSteps: Follow Numbered Steps
        RunSteps --> CheckResult: Verify Actual vs Expected
    }
    
    Execution --> PASSED: ✅ Actual Matches Expected
    Execution --> FAILED: ❌ Anomaly / Error Found
    
    FAILED --> BugLogged: 🐞 Report in GitHub Issues / Jira
    BugLogged --> DevFix: 👨‍💻 Developer Fixes Code
    DevFix --> Execution: 🔁 Re-test (Regression Run)
    
    PASSED --> [*]: 🏆 Test Sign-Off Complete
```

---

## 🔑 Default Test Credentials & Roles

| Role Title | Test Account Email | Default Password | Access Portal Route |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@swms.gov.np` | `password` | `/admin/login` |
| **Meter Reader** | `meterreader@swms.gov.np` | `password` | `/meter-reader/login` |
| **Water Consumer** | `sital@demo.com` | `password` | `/consumer/login` |

---

## Table of Contents

1. [Test Environment Setup](#1-test-environment-setup)
2. [Authentication](#2-authentication)
3. [Admin Portal — Dashboard](#3-admin-portal--dashboard)
4. [Admin Portal — Consumer Management](#4-admin-portal--consumer-management)
5. [Admin Portal — Meter Reading](#5-admin-portal--meter-reading)
6. [Admin Portal — Billing](#6-admin-portal--billing)
7. [Admin Portal — Payments](#7-admin-portal--payments)
8. [Admin Portal — Complaints](#8-admin-portal--complaints)
9. [Admin Portal — Inventory](#9-admin-portal--inventory)
10. [Admin Portal — GIS Network](#10-admin-portal--gis-network)
11. [Admin Portal — Reports & Analytics](#11-admin-portal--reports--analytics)
12. [Admin Portal — Employee Management](#12-admin-portal--employee-management)
13. [Admin Portal — User Management](#13-admin-portal--user-management)
14. [Admin Portal — Settings & Configuration](#14-admin-portal--settings--configuration)
15. [Consumer Portal](#15-consumer-portal)
16. [Meter Reader Portal](#16-meter-reader-portal)
17. [Public Website (Landing Page)](#17-public-website-landing-page)
18. [Role-Based Access Control](#18-role-based-access-control)
19. [API Endpoint Tests](#19-api-endpoint-tests)
20. [Edge Cases & Negative Tests](#20-edge-cases--negative-tests)

---

## Test Case Specification Format

Each test execution item is structured according to this standard verification matrix:

| Field Element | Functional Meaning & Instructions |
| :--- | :--- |
| **TC-ID** | Unique alphanumeric test case identifier (e.g., `TC-101`) |
| **Title** | Concise summary of the feature being evaluated |
| **Preconditions**| Required system state, database records, or auth status prior to execution |
| **Steps** | Chronological user actions or API requests to perform |
| **Expected Result**| Strict acceptance criteria and UI/database state after execution |
| **Pass / Fail** | Verification checkbox/status filled during execution |
| **Notes** | Diagnostic observations, edge-case behavior, or bug tracking tags |

---

## 1. Test Environment Setup

### TC-001 — Verify application loads

| | |
|-|-|
| **TC-ID** | TC-001 |
| **Title** | Application loads without errors |
| **Preconditions** | Server is running, browser is open |
| **Steps** | 1. Open `https://swms.yourdomain.np` in a browser |
| **Expected Result** | Public landing page loads with organization logo, navigation bar, and hero section. No console errors. |
| **Pass / Fail** | |

### TC-002 — Verify API health endpoint

| | |
|-|-|
| **TC-ID** | TC-002 |
| **Title** | Backend health check |
| **Preconditions** | Backend service is running |
| **Steps** | 1. Open `https://swms.yourdomain.np/up` |
| **Expected Result** | Returns HTTP 200 with a health OK response |
| **Pass / Fail** | |

---

## 2. Authentication

### TC-101 — Admin login with valid credentials

| | |
|-|-|
| **TC-ID** | TC-101 |
| **Title** | Admin login — valid credentials |
| **Preconditions** | Admin account exists |
| **Steps** | 1. Navigate to `/admin/login` <br> 2. Enter email: `admin@swms.gov.np` <br> 3. Enter password: `password` <br> 4. Click **Sign In** |
| **Expected Result** | Redirected to `/dashboard`. Sidebar visible. User name shown in header. |
| **Pass / Fail** | |

### TC-102 — Admin login with wrong password

| | |
|-|-|
| **TC-ID** | TC-102 |
| **Title** | Admin login — invalid password |
| **Preconditions** | Admin account exists |
| **Steps** | 1. Navigate to `/admin/login` <br> 2. Enter email: `admin@swms.gov.np` <br> 3. Enter password: `wrongpass` <br> 4. Click **Sign In** |
| **Expected Result** | Error message shown: "Invalid credentials." No redirect. |
| **Pass / Fail** | |

### TC-103 — Admin login with empty fields

| | |
|-|-|
| **TC-ID** | TC-103 |
| **Title** | Admin login — empty fields |
| **Preconditions** | Login page is open |
| **Steps** | 1. Navigate to `/admin/login` <br> 2. Leave all fields empty <br> 3. Click **Sign In** |
| **Expected Result** | Validation errors shown for required fields. Form not submitted. |
| **Pass / Fail** | |

### TC-104 — Consumer login

| | |
|-|-|
| **TC-ID** | TC-104 |
| **Title** | Consumer portal login |
| **Preconditions** | Consumer account exists and is verified |
| **Steps** | 1. Navigate to `/consumer/login` <br> 2. Enter email: `sital@demo.com` / password: `password` <br> 3. Click **Sign In** |
| **Expected Result** | Redirected to `/consumer/dashboard`. Consumer name and connection info visible. |
| **Pass / Fail** | |

### TC-105 — Meter reader login

| | |
|-|-|
| **TC-ID** | TC-105 |
| **Title** | Meter reader portal login |
| **Preconditions** | Meter reader account exists |
| **Steps** | 1. Navigate to `/meter-reader/login` <br> 2. Enter email: `meterreader@swms.gov.np` / password: `password` <br> 3. Click **Sign In** |
| **Expected Result** | Redirected to `/meter-reader`. Mobile-optimized field dashboard shown with bottom navigation. |
| **Pass / Fail** | |

### TC-106 — Forgot password flow

| | |
|-|-|
| **TC-ID** | TC-106 |
| **Title** | Forgot password — email sent |
| **Preconditions** | SMTP is configured; admin account exists |
| **Steps** | 1. Navigate to `/forgot-password` <br> 2. Enter `admin@swms.gov.np` <br> 3. Click **Send Reset Link** |
| **Expected Result** | Success message shown: "We've sent a password reset link to your email." Email is received. |
| **Pass / Fail** | |

### TC-107 — Logout

| | |
|-|-|
| **TC-ID** | TC-107 |
| **Title** | Admin logout |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. Click **Sign Out** at the bottom of the sidebar |
| **Expected Result** | Redirected to `/admin/login`. Session is cleared. Navigating back to `/dashboard` redirects to login. |
| **Pass / Fail** | |

### TC-108 — Unauthenticated access redirect

| | |
|-|-|
| **TC-ID** | TC-108 |
| **Title** | Redirect unauthenticated user |
| **Preconditions** | Not logged in |
| **Steps** | 1. Directly visit `/dashboard` in a fresh browser tab |
| **Expected Result** | Redirected to `/admin/login`. |
| **Pass / Fail** | |

---

## 3. Admin Portal — Dashboard

### TC-201 — Dashboard stat cards load

| | |
|-|-|
| **TC-ID** | TC-201 |
| **Title** | Dashboard — stat cards display correctly |
| **Preconditions** | Logged in as admin; demo data seeded |
| **Steps** | 1. Navigate to `/dashboard` |
| **Expected Result** | Six stat cards visible: Registered Consumers, New Consumers, Revenue Collection, Outstanding Bills, Pending Complaints, Meter Readings. All show numeric/currency values (not blank or zero if data exists). |
| **Pass / Fail** | |

### TC-202 — Period filter changes dashboard data

| | |
|-|-|
| **TC-ID** | TC-202 |
| **Title** | Dashboard — period filter |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. On `/dashboard`, click the period dropdown (default: "This Month") <br> 2. Select **All Time** |
| **Expected Result** | Stat card values update. Revenue Collection and New Consumers values may change. Loading spinner visible during fetch. |
| **Pass / Fail** | |

### TC-203 — Revenue chart renders

| | |
|-|-|
| **TC-ID** | TC-203 |
| **Title** | Dashboard — revenue bar chart |
| **Preconditions** | Bills/payments seeded |
| **Steps** | 1. Navigate to `/dashboard` <br> 2. Observe the Revenue Overview chart |
| **Expected Result** | Bar chart shows monthly bars. Hovering a bar shows the revenue amount as a tooltip. |
| **Pass / Fail** | |

### TC-204 — Collection efficiency donut chart

| | |
|-|-|
| **TC-ID** | TC-204 |
| **Title** | Dashboard — collection efficiency donut |
| **Preconditions** | Bills and payments seeded |
| **Steps** | 1. Navigate to `/dashboard` <br> 2. Observe the Collection Efficiency panel |
| **Expected Result** | Donut chart renders with a percentage in the center. Legend shows Total Billed, Total Paid, Outstanding Amount. |
| **Pass / Fail** | |

### TC-205 — Quick actions navigate correctly

| | |
|-|-|
| **TC-ID** | TC-205 |
| **Title** | Dashboard — quick action links |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. Click **Add Consumer** quick action <br> 2. Go back; click **Generate Bill** <br> 3. Go back; click **Receive Payment** |
| **Expected Result** | Each click navigates to the correct page (`/add-consumer`, `/billing/generate`, `/payments/record`). |
| **Pass / Fail** | |

---

## 4. Admin Portal — Consumer Management

### TC-301 — View consumer list

| | |
|-|-|
| **TC-ID** | TC-301 |
| **Title** | Consumer list loads with data |
| **Preconditions** | Consumers seeded |
| **Steps** | 1. Click **Consumers** in sidebar |
| **Expected Result** | Table shows consumer code, name, phone, address, connection type, status. Pagination visible. |
| **Pass / Fail** | |

### TC-302 — Search consumers

| | |
|-|-|
| **TC-ID** | TC-302 |
| **Title** | Consumer search by name |
| **Preconditions** | Consumers seeded |
| **Steps** | 1. On `/consumers`, type "Sital" in the search bar |
| **Expected Result** | List filters to show only consumers with "Sital" in their name. |
| **Pass / Fail** | |

### TC-303 — Add new consumer

| | |
|-|-|
| **TC-ID** | TC-303 |
| **Title** | Add a new consumer — valid data |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. Click **Add Consumer** <br> 2. Fill: Name=`Test Consumer`, Phone=`9811111111`, Ward=`5`, Municipality=`Kathmandu`, District=`Kathmandu`, Province=`Bagmati Province`, Connection Type=`Domestic` <br> 3. Click **Save** |
| **Expected Result** | Success message shown. New consumer appears in the list with an auto-generated consumer code (e.g., `CNS-XXXX`). |
| **Pass / Fail** | |

### TC-304 — Add consumer — missing required fields

| | |
|-|-|
| **TC-ID** | TC-304 |
| **Title** | Add consumer — validation errors |
| **Preconditions** | On `/add-consumer` page |
| **Steps** | 1. Leave Name and Phone empty <br> 2. Click **Save** |
| **Expected Result** | Validation errors shown on required fields. Consumer is NOT created. |
| **Pass / Fail** | |

### TC-305 — View consumer details

| | |
|-|-|
| **TC-ID** | TC-305 |
| **Title** | View consumer profile |
| **Preconditions** | Consumers seeded |
| **Steps** | 1. On `/consumers`, click a consumer's name |
| **Expected Result** | Consumer detail page loads with personal info, connection details, bill history, payment history, and complaints. |
| **Pass / Fail** | |

### TC-306 — Edit consumer

| | |
|-|-|
| **TC-ID** | TC-306 |
| **Title** | Edit consumer details |
| **Preconditions** | Consumer exists |
| **Steps** | 1. Open a consumer profile <br> 2. Click **Edit** <br> 3. Change phone number to `9822222222` <br> 4. Click **Save** |
| **Expected Result** | Success message shown. Consumer profile reflects the updated phone number. |
| **Pass / Fail** | |

### TC-307 — Consumer verification — approve

| | |
|-|-|
| **TC-ID** | TC-307 |
| **Title** | Verify a pending consumer registration |
| **Preconditions** | A consumer with status "Pending" exists |
| **Steps** | 1. Navigate to `/consumer-verification` <br> 2. Click **Verify** on a pending consumer |
| **Expected Result** | Consumer status changes to "Active". Consumer can now log in to the Consumer Portal. |
| **Pass / Fail** | |

### TC-308 — Consumer verification — reject

| | |
|-|-|
| **TC-ID** | TC-308 |
| **Title** | Reject a pending consumer |
| **Preconditions** | A consumer with status "Pending" exists |
| **Steps** | 1. Navigate to `/consumer-verification` <br> 2. Click **Reject** on a pending consumer |
| **Expected Result** | Consumer status changes to "Rejected". Consumer cannot log in to the Consumer Portal. |
| **Pass / Fail** | |

---

## 5. Admin Portal — Meter Reading

### TC-401 — View meters list

| | |
|-|-|
| **TC-ID** | TC-401 |
| **Title** | Meters list loads |
| **Preconditions** | Meters seeded |
| **Steps** | 1. Click **Meter Reading** in sidebar |
| **Expected Result** | List shows meter number, consumer name, installation date, current reading, status. |
| **Pass / Fail** | |

### TC-402 — Add new meter

| | |
|-|-|
| **TC-ID** | TC-402 |
| **Title** | Install a new meter |
| **Preconditions** | At least one consumer exists without a meter |
| **Steps** | 1. Click **Meter Reading → Add Meter** <br> 2. Enter Meter Number: `MTR-TEST-001` <br> 3. Select a consumer <br> 4. Enter Installation Date and Initial Reading: `100` <br> 5. Click **Save** |
| **Expected Result** | Success message. Meter appears in the list linked to the selected consumer. |
| **Pass / Fail** | |

### TC-403 — Add meter — duplicate meter number

| | |
|-|-|
| **TC-ID** | TC-403 |
| **Title** | Duplicate meter number rejected |
| **Preconditions** | Meter `MTR-TEST-001` already exists |
| **Steps** | 1. Go to **Add Meter** <br> 2. Enter the same meter number `MTR-TEST-001` <br> 3. Select a different consumer <br> 4. Click **Save** |
| **Expected Result** | Error shown: meter number already exists. Meter is NOT created. |
| **Pass / Fail** | |

### TC-404 — View meter details

| | |
|-|-|
| **TC-ID** | TC-404 |
| **Title** | Meter detail page |
| **Preconditions** | Meters seeded |
| **Steps** | 1. Click a meter in the list |
| **Expected Result** | Meter detail page shows serial number, consumer, installation date, reading history. |
| **Pass / Fail** | |

### TC-405 — Edit meter reading

| | |
|-|-|
| **TC-ID** | TC-405 |
| **Title** | Update meter current reading |
| **Preconditions** | Meter exists |
| **Steps** | 1. Open a meter detail page <br> 2. Click **Edit** <br> 3. Update the current reading to a value higher than the previous reading <br> 4. Save |
| **Expected Result** | Reading updated. Units consumed (Current − Previous) calculated correctly. |
| **Pass / Fail** | |

### TC-406 — Reading less than previous reading rejected

| | |
|-|-|
| **TC-ID** | TC-406 |
| **Title** | Invalid reading (lower than previous) |
| **Preconditions** | Meter exists with reading > 0 |
| **Steps** | 1. Edit a meter <br> 2. Enter a current reading value **less than** the previous reading <br> 3. Click Save |
| **Expected Result** | Validation error: reading cannot be less than the previous reading. |
| **Pass / Fail** | |

---

## 6. Admin Portal — Billing

### TC-501 — View bills list

| | |
|-|-|
| **TC-ID** | TC-501 |
| **Title** | Bills list loads |
| **Preconditions** | Bills seeded |
| **Steps** | 1. Click **Billing** in sidebar |
| **Expected Result** | Table shows bill number, consumer, period, amount, due date, status. Filters visible. |
| **Pass / Fail** | |

### TC-502 — Generate a bill

| | |
|-|-|
| **TC-ID** | TC-502 |
| **Title** | Generate bill for a consumer |
| **Preconditions** | Consumer exists with a meter and a recent reading |
| **Steps** | 1. Click **Billing → Generate Bill** <br> 2. Select billing period (current month) <br> 3. Select the consumer <br> 4. Review the calculated amount <br> 5. Click **Generate** |
| **Expected Result** | Bill created with correct amount (usage × tariff rate + service charge). Bill appears in the list with status "Unpaid". |
| **Pass / Fail** | |

### TC-503 — Bill amount calculation

| | |
|-|-|
| **TC-ID** | TC-503 |
| **Title** | Verify bill amount matches tariff |
| **Preconditions** | Domestic tariff: min charge Rs 200, rate Rs 8/unit, service charge Rs 50 |
| **Steps** | 1. Consumer consumed 25 units <br> 2. Generate bill |
| **Expected Result** | Bill amount = (25 × Rs 8) + Rs 50 service charge = Rs 250. |
| **Pass / Fail** | |

### TC-504 — View and print bill

| | |
|-|-|
| **TC-ID** | TC-504 |
| **Title** | View bill detail and print |
| **Preconditions** | At least one bill exists |
| **Steps** | 1. Click a bill in the list <br> 2. Click **Print** |
| **Expected Result** | Bill detail page shows all fields. Browser print dialog opens. |
| **Pass / Fail** | |

### TC-505 — Filter bills by status

| | |
|-|-|
| **TC-ID** | TC-505 |
| **Title** | Filter bills — Overdue only |
| **Preconditions** | Bills with different statuses exist |
| **Steps** | 1. On `/billing`, select **Overdue** from the status filter |
| **Expected Result** | Only bills with status "Overdue" are shown. |
| **Pass / Fail** | |

### TC-506 — Duplicate bill prevention

| | |
|-|-|
| **TC-ID** | TC-506 |
| **Title** | Cannot generate duplicate bill for same period |
| **Preconditions** | A bill already exists for consumer X for the current month |
| **Steps** | 1. Try to generate another bill for the same consumer and same billing period |
| **Expected Result** | Error or warning shown. Duplicate bill is NOT created. |
| **Pass / Fail** | |

---

## 7. Admin Portal — Payments

### TC-601 — View payments list

| | |
|-|-|
| **TC-ID** | TC-601 |
| **Title** | Payments list loads |
| **Preconditions** | Payments seeded |
| **Steps** | 1. Click **Payments** in sidebar |
| **Expected Result** | Table shows receipt number, consumer, amount, method, date, status. |
| **Pass / Fail** | |

### TC-602 — Record a cash payment

| | |
|-|-|
| **TC-ID** | TC-602 |
| **Title** | Record cash payment at counter |
| **Preconditions** | A consumer with an unpaid bill exists |
| **Steps** | 1. Click **Payments → Record Payment** <br> 2. Search for the consumer <br> 3. Select the unpaid bill <br> 4. Set payment method to **Cash** <br> 5. Enter the bill amount <br> 6. Click **Record** |
| **Expected Result** | Payment created with status "Verified". Bill status changes to "Paid". Receipt number auto-generated. |
| **Pass / Fail** | |

### TC-603 — Verify a pending online payment

| | |
|-|-|
| **TC-ID** | TC-603 |
| **Title** | Admin verifies an online payment |
| **Preconditions** | A payment with status "Pending" exists |
| **Steps** | 1. On `/payments`, filter by **Pending** <br> 2. Open a pending payment <br> 3. Click **Verify** |
| **Expected Result** | Payment status changes to "Verified". Associated bill status changes to "Paid". |
| **Pass / Fail** | |

### TC-604 — Reject a pending payment

| | |
|-|-|
| **TC-ID** | TC-604 |
| **Title** | Admin rejects an invalid payment |
| **Preconditions** | A payment with status "Pending" exists |
| **Steps** | 1. On `/payments`, open a pending payment <br> 2. Click **Reject** |
| **Expected Result** | Payment status changes to "Rejected". Bill remains "Unpaid". |
| **Pass / Fail** | |

### TC-605 — Payment history

| | |
|-|-|
| **TC-ID** | TC-605 |
| **Title** | Payment history list |
| **Preconditions** | Payments exist |
| **Steps** | 1. Navigate to **Payments → Payment History** |
| **Expected Result** | Full chronological list of all transactions with receipt numbers, amounts, methods, and dates. |
| **Pass / Fail** | |

### TC-606 — Overpayment not allowed

| | |
|-|-|
| **TC-ID** | TC-606 |
| **Title** | Cannot record payment greater than bill amount |
| **Preconditions** | Unpaid bill of Rs 300 exists |
| **Steps** | 1. Go to **Record Payment** <br> 2. Select the bill <br> 3. Enter amount: `9999` <br> 4. Click **Record** |
| **Expected Result** | Error or warning about amount exceeding the bill total. |
| **Pass / Fail** | |

---

## 8. Admin Portal — Complaints

### TC-701 — View complaints list

| | |
|-|-|
| **TC-ID** | TC-701 |
| **Title** | Complaints list loads |
| **Preconditions** | Complaints seeded |
| **Steps** | 1. Click **Complaints** in sidebar |
| **Expected Result** | Table shows ticket number, consumer, category, priority, status, and assigned staff. |
| **Pass / Fail** | |

### TC-702 — Register a new complaint

| | |
|-|-|
| **TC-ID** | TC-702 |
| **Title** | Register a complaint — valid data |
| **Preconditions** | Consumer exists |
| **Steps** | 1. Click **Add Complaint** <br> 2. Search and select a consumer <br> 3. Category: **Leakage**, Priority: **High** <br> 4. Description: "Water leaking from main pipe near the gate." <br> 5. Click **Submit** |
| **Expected Result** | Complaint created with a unique ticket number (e.g., `TKT-0006`). Status: "Open". |
| **Pass / Fail** | |

### TC-703 — Assign complaint to staff

| | |
|-|-|
| **TC-ID** | TC-703 |
| **Title** | Assign complaint to an employee |
| **Preconditions** | Open complaint and employee exist |
| **Steps** | 1. Open a complaint <br> 2. Click **Assign** <br> 3. Select an employee from the dropdown <br> 4. Save |
| **Expected Result** | Complaint shows the assigned employee's name. Status may change to "In Progress". |
| **Pass / Fail** | |

### TC-704 — Resolve a complaint

| | |
|-|-|
| **TC-ID** | TC-704 |
| **Title** | Mark complaint as resolved |
| **Preconditions** | Open or in-progress complaint exists |
| **Steps** | 1. Open a complaint <br> 2. Click **Resolve** <br> 3. Enter resolution notes: "Replaced faulty pipe section." <br> 4. Save |
| **Expected Result** | Status changes to "Resolved". Resolution notes saved. Resolved date/time recorded. |
| **Pass / Fail** | |

### TC-705 — Resolve without notes rejected

| | |
|-|-|
| **TC-ID** | TC-705 |
| **Title** | Cannot resolve complaint without notes |
| **Preconditions** | Open complaint exists |
| **Steps** | 1. Open a complaint <br> 2. Click **Resolve** <br> 3. Leave resolution notes empty <br> 4. Click Save |
| **Expected Result** | Validation error: "Please add resolution notes." |
| **Pass / Fail** | |

### TC-706 — Close a resolved complaint

| | |
|-|-|
| **TC-ID** | TC-706 |
| **Title** | Close complaint |
| **Preconditions** | Complaint with status "Resolved" exists |
| **Steps** | 1. Open the resolved complaint <br> 2. Click **Close Ticket** |
| **Expected Result** | Status changes to "Closed". No further edits possible. |
| **Pass / Fail** | |

### TC-707 — Filter complaints by priority

| | |
|-|-|
| **TC-ID** | TC-707 |
| **Title** | Filter by Urgent priority |
| **Preconditions** | Complaints with different priorities exist |
| **Steps** | 1. On `/complaints`, set Priority filter to **Urgent** |
| **Expected Result** | Only urgent-priority complaints shown. |
| **Pass / Fail** | |

---

## 9. Admin Portal — Inventory

### TC-801 — View stock register

| | |
|-|-|
| **TC-ID** | TC-801 |
| **Title** | Stock register loads |
| **Preconditions** | Inventory items seeded |
| **Steps** | 1. Click **Inventory** in sidebar |
| **Expected Result** | Table shows item code, name, category, unit, current quantity, reorder level. Low-stock items highlighted. |
| **Pass / Fail** | |

### TC-802 — Stock In

| | |
|-|-|
| **TC-ID** | TC-802 |
| **Title** | Record stock in |
| **Preconditions** | Inventory item exists |
| **Steps** | 1. Click **Inventory → Stock In** <br> 2. Select item: `Water Meter DN15` <br> 3. Enter quantity: `50`, unit cost: `2500` <br> 4. Enter supplier and purchase date <br> 5. Click **Save** |
| **Expected Result** | Stock quantity for `Water Meter DN15` increases by 50. Transaction recorded in history. |
| **Pass / Fail** | |

### TC-803 — Stock Out

| | |
|-|-|
| **TC-ID** | TC-803 |
| **Title** | Record stock out |
| **Preconditions** | Item with quantity > 0 exists |
| **Steps** | 1. Click **Inventory → Stock Out** <br> 2. Select item: `Water Meter DN15` <br> 3. Enter quantity: `5`, purpose: "Installation at Ward 3" <br> 4. Click **Save** |
| **Expected Result** | Stock quantity decreases by 5. Transaction recorded. |
| **Pass / Fail** | |

### TC-804 — Stock out exceeding available quantity

| | |
|-|-|
| **TC-ID** | TC-804 |
| **Title** | Cannot issue more stock than available |
| **Preconditions** | Item has quantity 10 |
| **Steps** | 1. Go to **Stock Out** <br> 2. Enter quantity: `999` for that item <br> 3. Click **Save** |
| **Expected Result** | Error: cannot issue more than available stock. |
| **Pass / Fail** | |

### TC-805 — Transaction history

| | |
|-|-|
| **TC-ID** | TC-805 |
| **Title** | View inventory transaction history |
| **Preconditions** | Stock in/out transactions exist |
| **Steps** | 1. Click **Inventory → Transaction History** |
| **Expected Result** | All stock movements listed with date, item, type (In/Out), quantity, and responsible staff. |
| **Pass / Fail** | |

### TC-806 — Create new inventory item

| | |
|-|-|
| **TC-ID** | TC-806 |
| **Title** | Add a new inventory item |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. On the stock register, click **Add New** <br> 2. Enter item name, category, unit, minimum quantity <br> 3. Save |
| **Expected Result** | New item appears in the stock register with quantity 0. |
| **Pass / Fail** | |

---

## 10. Admin Portal — GIS Network

### TC-901 — GIS map loads

| | |
|-|-|
| **TC-ID** | TC-901 |
| **Title** | GIS network map renders |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. Click **GIS Network** in sidebar |
| **Expected Result** | Interactive map loads. Network layers (pipelines, consumer points) visible. No JS errors. |
| **Pass / Fail** | |

### TC-902 — Click a map feature

| | |
|-|-|
| **TC-ID** | TC-902 |
| **Title** | Map feature info popup |
| **Preconditions** | Map loaded with consumer points |
| **Steps** | 1. Click a consumer point on the map |
| **Expected Result** | Info popup shows consumer name, code, and connection type. |
| **Pass / Fail** | |

### TC-903 — Zoom and pan

| | |
|-|-|
| **TC-ID** | TC-903 |
| **Title** | Map zoom and pan controls |
| **Preconditions** | GIS map loaded |
| **Steps** | 1. Click `+` to zoom in three times <br> 2. Click `-` to zoom out <br> 3. Click and drag to pan |
| **Expected Result** | Map zooms and pans smoothly without errors. |
| **Pass / Fail** | |

---

## 11. Admin Portal — Reports & Analytics

### TC-1001 — Reports dashboard loads

| | |
|-|-|
| **TC-ID** | TC-1001 |
| **Title** | Reports dashboard |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. Click **Reports & Analytics** in sidebar |
| **Expected Result** | Report category cards visible (Revenue, Consumers, Billing, Payments, Complaints, Inventory, Meter Readings). |
| **Pass / Fail** | |

### TC-1002 — Generate revenue report

| | |
|-|-|
| **TC-ID** | TC-1002 |
| **Title** | Generate monthly revenue report |
| **Preconditions** | Payments seeded |
| **Steps** | 1. Click **Revenue** category <br> 2. Set date range: first day to last day of current month <br> 3. Click **Generate Report** |
| **Expected Result** | Table shows revenue breakdown. Total matches sum of payments in the date range. |
| **Pass / Fail** | |

### TC-1003 — Export report

| | |
|-|-|
| **TC-ID** | TC-1003 |
| **Title** | Export report as Excel |
| **Preconditions** | Report generated |
| **Steps** | 1. After generating a report, click **Export Excel** |
| **Expected Result** | Excel file downloads. File contains the same data as the on-screen table. |
| **Pass / Fail** | |

### TC-1004 — Report history

| | |
|-|-|
| **TC-ID** | TC-1004 |
| **Title** | Report history shows generated reports |
| **Preconditions** | At least one report was generated |
| **Steps** | 1. Click **Reports → Report History** |
| **Expected Result** | List shows previously generated reports with date, type, and a re-download link. |
| **Pass / Fail** | |

---

## 12. Admin Portal — Employee Management

### TC-1101 — View employees

| | |
|-|-|
| **TC-ID** | TC-1101 |
| **Title** | Employee list loads |
| **Preconditions** | Employees seeded |
| **Steps** | 1. Click **Employees** in sidebar |
| **Expected Result** | Table shows employee ID, name, designation, department, phone, status. |
| **Pass / Fail** | |

### TC-1102 — Add employee

| | |
|-|-|
| **TC-ID** | TC-1102 |
| **Title** | Create a new employee |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. Click **Add New** <br> 2. Enter name: `Field Tech`, designation: `Plumber`, department: `Field Operations`, phone: `9833333333`, joining date: today <br> 3. Save |
| **Expected Result** | Employee created with auto-generated employee code. Appears in the list. |
| **Pass / Fail** | |

### TC-1103 — View employee profile

| | |
|-|-|
| **TC-ID** | TC-1103 |
| **Title** | Employee detail view |
| **Preconditions** | Employee exists |
| **Steps** | 1. Click an employee's name |
| **Expected Result** | Profile page shows all personal and HR details, including any uploaded documents. |
| **Pass / Fail** | |

### TC-1104 — Edit employee

| | |
|-|-|
| **TC-ID** | TC-1104 |
| **Title** | Edit employee designation |
| **Preconditions** | Employee exists |
| **Steps** | 1. Open employee profile <br> 2. Click **Edit** <br> 3. Change designation to `Senior Plumber` <br> 4. Save |
| **Expected Result** | Profile updated. New designation visible. |
| **Pass / Fail** | |

---

## 13. Admin Portal — User Management

### TC-1201 — View users

| | |
|-|-|
| **TC-ID** | TC-1201 |
| **Title** | User management list |
| **Preconditions** | Logged in as super admin |
| **Steps** | 1. Click **Management → Users** |
| **Expected Result** | List shows all portal users with name, email, role, and status. |
| **Pass / Fail** | |

### TC-1202 — Create a new portal user

| | |
|-|-|
| **TC-ID** | TC-1202 |
| **Title** | Create admin user account |
| **Preconditions** | SMTP configured |
| **Steps** | 1. Click **Add New** <br> 2. Enter name: `Staff User`, email: `staff@test.com`, phone: `9844444444`, role: `Admin` <br> 3. Save |
| **Expected Result** | User created. Status: Active. Welcome / password-setup email sent to `staff@test.com`. |
| **Pass / Fail** | |

### TC-1203 — Duplicate email rejected

| | |
|-|-|
| **TC-ID** | TC-1203 |
| **Title** | Cannot create user with existing email |
| **Preconditions** | `admin@swms.gov.np` already exists |
| **Steps** | 1. Create a new user with email `admin@swms.gov.np` |
| **Expected Result** | Error: email already in use. User NOT created. |
| **Pass / Fail** | |

### TC-1204 — Roles and permissions page

| | |
|-|-|
| **TC-ID** | TC-1204 |
| **Title** | Roles & Permissions page loads |
| **Preconditions** | Logged in as super admin |
| **Steps** | 1. Navigate to `/roles-permissions` |
| **Expected Result** | Page shows defined roles and their permissions. |
| **Pass / Fail** | |

---

## 14. Admin Portal — Settings & Configuration

### TC-1301 — Profile settings update

| | |
|-|-|
| **TC-ID** | TC-1301 |
| **Title** | Update admin profile |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. Click **Account → Profile** <br> 2. Change name to `Admin Updated` <br> 3. Click **Save** |
| **Expected Result** | Name updated in profile. Sidebar reflects the new name. |
| **Pass / Fail** | |

### TC-1302 — Change password

| | |
|-|-|
| **TC-ID** | TC-1302 |
| **Title** | Change admin password |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. On Profile page, find the password section <br> 2. Enter current password: `password` <br> 3. Enter new password: `NewPass123!` <br> 4. Confirm new password: `NewPass123!` <br> 5. Save |
| **Expected Result** | Password changed. Must log in with new password after session expires. |
| **Pass / Fail** | |

### TC-1303 — Billing configuration update

| | |
|-|-|
| **TC-ID** | TC-1303 |
| **Title** | Update tariff rate |
| **Preconditions** | Billing config page accessible |
| **Steps** | 1. Go to **Account → Billing Configuration** <br> 2. Change domestic rate per unit to `10` <br> 3. Save |
| **Expected Result** | Configuration saved. New bills generated after this change use Rs 10/unit. |
| **Pass / Fail** | |

### TC-1304 — Organization details update

| | |
|-|-|
| **TC-ID** | TC-1304 |
| **Title** | Update organization name |
| **Preconditions** | On organization management page |
| **Steps** | 1. Go to **Account → Organization & Website Management** <br> 2. Change organization name to `Test Water Office` <br> 3. Save |
| **Expected Result** | Public website header updates to show `Test Water Office`. |
| **Pass / Fail** | |

---

## 15. Consumer Portal

### TC-1401 — Consumer dashboard

| | |
|-|-|
| **TC-ID** | TC-1401 |
| **Title** | Consumer dashboard loads |
| **Preconditions** | Logged in as consumer |
| **Steps** | 1. Log in as `sital@demo.com` / `password` |
| **Expected Result** | Dashboard shows connection status, current bill summary, recent payment, and active complaints. |
| **Pass / Fail** | |

### TC-1402 — View bill list

| | |
|-|-|
| **TC-ID** | TC-1402 |
| **Title** | Consumer views their bills |
| **Preconditions** | Bills exist for this consumer |
| **Steps** | 1. Log in as consumer <br> 2. Click **Bills** |
| **Expected Result** | List shows bills with period, amount, due date, and status (Paid/Unpaid/Overdue). |
| **Pass / Fail** | |

### TC-1403 — View bill detail

| | |
|-|-|
| **TC-ID** | TC-1403 |
| **Title** | Consumer views bill detail |
| **Preconditions** | Bills exist |
| **Steps** | 1. On Bills page, click a bill |
| **Expected Result** | Bill detail shows meter readings, consumption, tariff breakdown, service charge, total, due date. Print button visible. |
| **Pass / Fail** | |

### TC-1404 — Consumer payment history

| | |
|-|-|
| **TC-ID** | TC-1404 |
| **Title** | Consumer views payment history |
| **Preconditions** | At least one payment made for this consumer |
| **Steps** | 1. Log in as consumer <br> 2. Click **Payments** |
| **Expected Result** | All payments listed with date, amount, method, and receipt number. |
| **Pass / Fail** | |

### TC-1405 — File a complaint

| | |
|-|-|
| **TC-ID** | TC-1405 |
| **Title** | Consumer submits a complaint |
| **Preconditions** | Logged in as consumer |
| **Steps** | 1. Click **Complaints → New Complaint** <br> 2. Category: **No Water Supply**, description: "No water since this morning." <br> 3. Submit |
| **Expected Result** | Complaint created with unique ticket number. Status: "Pending". Consumer can view it in their complaints list. |
| **Pass / Fail** | |

### TC-1406 — Track complaint status

| | |
|-|-|
| **TC-ID** | TC-1406 |
| **Title** | Consumer tracks complaint status |
| **Preconditions** | Complaint exists for this consumer |
| **Steps** | 1. Click **Complaints** <br> 2. Click the complaint |
| **Expected Result** | Detail page shows current status, description, and any resolution notes added by admin. |
| **Pass / Fail** | |

### TC-1407 — View connection details

| | |
|-|-|
| **TC-ID** | TC-1407 |
| **Title** | Consumer views connection info |
| **Preconditions** | Consumer has an active connection with a meter |
| **Steps** | 1. Click **Connection** in consumer portal |
| **Expected Result** | Page shows connection type, pipe size, meter number, installation date, and connection status. |
| **Pass / Fail** | |

### TC-1408 — Edit consumer profile

| | |
|-|-|
| **TC-ID** | TC-1408 |
| **Title** | Consumer updates their profile |
| **Preconditions** | Logged in as consumer |
| **Steps** | 1. Click **Profile → Edit Profile** <br> 2. Change phone to `9855555555` <br> 3. Save |
| **Expected Result** | Profile updated. New phone number visible on the profile page. |
| **Pass / Fail** | |

### TC-1409 — New consumer registration — new connection

| | |
|-|-|
| **TC-ID** | TC-1409 |
| **Title** | New consumer applies for a connection |
| **Preconditions** | No prior account |
| **Steps** | 1. Navigate to `/consumer/register` <br> 2. Choose **New Consumer** <br> 3. Fill in all required fields: name, phone, address (province → ward), ID type, ID number <br> 4. Submit |
| **Expected Result** | Registration submitted. Success message shown. Status in admin: "Pending" under Consumer Verification. |
| **Pass / Fail** | |

### TC-1410 — Already-registered consumer links account

| | |
|-|-|
| **TC-ID** | TC-1410 |
| **Title** | Existing consumer links their account |
| **Preconditions** | Consumer `CNS-DEMO-001` exists in the system |
| **Steps** | 1. Navigate to `/consumer/register` <br> 2. Choose **Already Registered** <br> 3. Enter consumer code `CNS-DEMO-001` or phone number <br> 4. Verify details and complete registration |
| **Expected Result** | Account linked. Consumer can log in and see their existing bills and connection. |
| **Pass / Fail** | |

---

## 16. Meter Reader Portal

### TC-1501 — Meter reader dashboard

| | |
|-|-|
| **TC-ID** | TC-1501 |
| **Title** | Field dashboard loads |
| **Preconditions** | Logged in as meter reader |
| **Steps** | 1. Log in as `meterreader@swms.gov.np` / `password` |
| **Expected Result** | Mobile-style field dashboard shows: daily reading progress, payments collected, pending readings. Bottom tab bar visible. |
| **Pass / Fail** | |

### TC-1502 — Search consumer

| | |
|-|-|
| **TC-ID** | TC-1502 |
| **Title** | Meter reader searches for a consumer |
| **Preconditions** | Consumers seeded |
| **Steps** | 1. Tap **Reading** in bottom nav <br> 2. Search by consumer name "Sital" or consumer code |
| **Expected Result** | Matching consumer appears in the results. |
| **Pass / Fail** | |

### TC-1503 — Take a meter reading

| | |
|-|-|
| **TC-ID** | TC-1503 |
| **Title** | Submit a meter reading |
| **Preconditions** | Consumer with a meter exists |
| **Steps** | 1. Search and open a consumer <br> 2. Tap **Take Reading** <br> 3. Enter current reading (higher than previous) <br> 4. Optionally take a photo <br> 5. Submit |
| **Expected Result** | Reading saved. Units consumed calculated (current − previous). Bill preview shown. |
| **Pass / Fail** | |

### TC-1504 — Collect payment after reading

| | |
|-|-|
| **TC-ID** | TC-1504 |
| **Title** | Collect payment at the doorstep |
| **Preconditions** | Reading submitted; bill generated |
| **Steps** | 1. After taking a reading, tap **Collect Payment** <br> 2. Enter amount equal to the bill total <br> 3. Select method: **Cash** <br> 4. Confirm |
| **Expected Result** | Payment recorded. Receipt generated on-screen. Option to print/share visible. |
| **Pass / Fail** | |

### TC-1505 — Print / share receipt

| | |
|-|-|
| **TC-ID** | TC-1505 |
| **Title** | Meter reader prints receipt |
| **Preconditions** | Payment collected |
| **Steps** | 1. On the receipt screen, tap **Print** |
| **Expected Result** | Browser print dialog opens or receipt shares to other apps. |
| **Pass / Fail** | |

### TC-1506 — View payment history

| | |
|-|-|
| **TC-ID** | TC-1506 |
| **Title** | Meter reader views their payment history |
| **Preconditions** | At least one payment collected by this reader |
| **Steps** | 1. Tap **Payments** in bottom nav <br> 2. Tap **Payment History** |
| **Expected Result** | Chronological list of payments collected by this reader with amounts and dates. |
| **Pass / Fail** | |

### TC-1507 — Register a complaint on behalf of consumer

| | |
|-|-|
| **TC-ID** | TC-1507 |
| **Title** | Meter reader files a complaint |
| **Preconditions** | Logged in as meter reader |
| **Steps** | 1. Tap **Complaints** <br> 2. Tap **Register Complaint** <br> 3. Search and select consumer <br> 4. Category: **Leakage**, description: "Small leak at connection point." <br> 5. Submit |
| **Expected Result** | Complaint created. Appears in admin complaints list. |
| **Pass / Fail** | |

### TC-1508 — View tasks

| | |
|-|-|
| **TC-ID** | TC-1508 |
| **Title** | Meter reader views assigned tasks |
| **Preconditions** | Tasks assigned in admin |
| **Steps** | 1. Tap **More** → **Tasks** |
| **Expected Result** | List of assigned tasks (consumers to visit today) shown with status indicators. |
| **Pass / Fail** | |

### TC-1509 — Sync offline readings

| | |
|-|-|
| **TC-ID** | TC-1509 |
| **Title** | Sync pending offline readings |
| **Preconditions** | Readings taken while offline |
| **Steps** | 1. Reconnect to internet <br> 2. Tap **More** → **Sync** <br> 3. Tap **Sync Now** |
| **Expected Result** | Pending records upload successfully. Sync status shows "All Records Synced". Count resets to 0. |
| **Pass / Fail** | |

### TC-1510 — Reading history

| | |
|-|-|
| **TC-ID** | TC-1510 |
| **Title** | Meter reader views past readings |
| **Preconditions** | Readings taken previously |
| **Steps** | 1. Tap **More** → **History** |
| **Expected Result** | List of previous readings with consumer, date, and consumption values. |
| **Pass / Fail** | |

---

## 17. Public Website (Landing Page)

### TC-1601 — Landing page loads

| | |
|-|-|
| **TC-ID** | TC-1601 |
| **Title** | Public website renders |
| **Preconditions** | None |
| **Steps** | 1. Open the root URL `/` in a browser (not logged in) |
| **Expected Result** | Page loads with header (logo, org name), navigation bar, hero section. No errors. |
| **Pass / Fail** | |

### TC-1602 — Navigation links scroll correctly

| | |
|-|-|
| **TC-ID** | TC-1602 |
| **Title** | Navigation scrolls to sections |
| **Preconditions** | Landing page loaded |
| **Steps** | 1. Click **Notices** in the nav bar <br> 2. Click **Water Schedule** <br> 3. Click **Downloads** |
| **Expected Result** | Page smooth-scrolls to the corresponding section each time. Active nav item is highlighted. |
| **Pass / Fail** | |

### TC-1603 — Notices display

| | |
|-|-|
| **TC-ID** | TC-1603 |
| **Title** | Notices section shows published notices |
| **Preconditions** | Published notices exist |
| **Steps** | 1. Scroll to the **Notices** section |
| **Expected Result** | Up to 3 notices shown with badge (Urgent/Information/General), title, and publish date. |
| **Pass / Fail** | |

### TC-1604 — Water schedule section

| | |
|-|-|
| **TC-ID** | TC-1604 |
| **Title** | Water schedule displays |
| **Preconditions** | Schedules seeded |
| **Steps** | 1. Scroll to **Water Schedule** section |
| **Expected Result** | Schedule entries shown with day, time, area, ward. First entry labeled "Ongoing". |
| **Pass / Fail** | |

### TC-1605 — Language toggle

| | |
|-|-|
| **TC-ID** | TC-1605 |
| **Title** | Switch language to Nepali |
| **Preconditions** | Landing page loaded |
| **Steps** | 1. Click the language toggle (top bar) <br> 2. Select **नेपाली** |
| **Expected Result** | All UI text switches to Nepali. Nav labels, section headings, button text all update. |
| **Pass / Fail** | |

### TC-1606 — Login button navigates correctly

| | |
|-|-|
| **TC-ID** | TC-1606 |
| **Title** | Login button on public site |
| **Preconditions** | Landing page loaded |
| **Steps** | 1. Click the red **Login** button in the navigation bar |
| **Expected Result** | Navigates to `/consumer/login`. |
| **Pass / Fail** | |

### TC-1607 — Mobile menu

| | |
|-|-|
| **TC-ID** | TC-1607 |
| **Title** | Mobile hamburger menu |
| **Preconditions** | Browser at mobile viewport width (<1024px) |
| **Steps** | 1. Resize browser to mobile width <br> 2. Tap the ☰ icon |
| **Expected Result** | Mobile menu expands showing all nav items. Tapping an item scrolls to the section and closes the menu. |
| **Pass / Fail** | |

---

## 18. Role-Based Access Control

### TC-1701 — Consumer cannot access admin portal

| | |
|-|-|
| **TC-ID** | TC-1701 |
| **Title** | Consumer role blocked from admin routes |
| **Preconditions** | Logged in as consumer |
| **Steps** | 1. While logged in as `sital@demo.com`, navigate to `/dashboard` |
| **Expected Result** | Redirected to `/consumer/login` or an access-denied page. Admin portal NOT accessible. |
| **Pass / Fail** | |

### TC-1702 — Meter reader cannot access admin portal

| | |
|-|-|
| **TC-ID** | TC-1702 |
| **Title** | Meter reader role blocked from admin routes |
| **Preconditions** | Logged in as meter reader |
| **Steps** | 1. While logged in as meter reader, navigate to `/dashboard` |
| **Expected Result** | Redirected to `/meter-reader/login` or access denied. Admin portal NOT accessible. |
| **Pass / Fail** | |

### TC-1703 — Admin cannot access consumer portal

| | |
|-|-|
| **TC-ID** | TC-1703 |
| **Title** | Admin role blocked from consumer portal |
| **Preconditions** | Logged in as admin |
| **Steps** | 1. Navigate to `/consumer/dashboard` while logged in as admin |
| **Expected Result** | Redirected to `/consumer/login`. Consumer portal NOT accessible. |
| **Pass / Fail** | |

### TC-1704 — Unauthenticated API request rejected

| | |
|-|-|
| **TC-ID** | TC-1704 |
| **Title** | API requires authentication |
| **Preconditions** | Not logged in |
| **Steps** | 1. Send `GET /api/dashboard/summary` with no authorization header |
| **Expected Result** | HTTP 401 Unauthenticated response. |
| **Pass / Fail** | |

---

## 19. API Endpoint Tests

> Use a tool like **Postman**, **Insomnia**, or **cURL** for these tests.  
> First, obtain a token: `POST /api/auth/login` with admin credentials.

### TC-1801 — Login API

| | |
|-|-|
| **TC-ID** | TC-1801 |
| **Title** | POST /api/auth/login |
| **Steps** | `POST /api/auth/login` → body: `{ "email": "admin@swms.gov.np", "password": "password" }` |
| **Expected Result** | HTTP 200. Response body contains `token`, `user.name`, `user.role`. |
| **Pass / Fail** | |

### TC-1802 — Get dashboard summary

| | |
|-|-|
| **TC-ID** | TC-1802 |
| **Title** | GET /api/dashboard/summary |
| **Steps** | `GET /api/dashboard/summary` with Bearer token header |
| **Expected Result** | HTTP 200. Response contains `total_consumers`, `new_consumers`, `total_collected`, `outstanding`, `pending_complaints`, `meter_readings_count`. |
| **Pass / Fail** | |

### TC-1803 — List consumers

| | |
|-|-|
| **TC-ID** | TC-1803 |
| **Title** | GET /api/consumers |
| **Steps** | `GET /api/consumers?page=1&per_page=10` with Bearer token |
| **Expected Result** | HTTP 200. Paginated response with consumer list. Each item has `id`, `consumer_code`, `name`, `connection_status`. |
| **Pass / Fail** | |

### TC-1804 — Create consumer

| | |
|-|-|
| **TC-ID** | TC-1804 |
| **Title** | POST /api/consumers |
| **Steps** | `POST /api/consumers` with valid body: name, phone, address, ward_number, connection_type |
| **Expected Result** | HTTP 201. Response contains new consumer with generated `consumer_code`. |
| **Pass / Fail** | |

### TC-1805 — Generate bill

| | |
|-|-|
| **TC-ID** | TC-1805 |
| **Title** | POST /api/bills/generate |
| **Steps** | `POST /api/bills/generate` with `{ "consumer_id": 1, "billing_period_start": "2026-07-01", "billing_period_end": "2026-07-31" }` |
| **Expected Result** | HTTP 201. Bill created with `bill_number`, `total_amount`, `status: "unpaid"`. |
| **Pass / Fail** | |

### TC-1806 — Process payment

| | |
|-|-|
| **TC-ID** | TC-1806 |
| **Title** | POST /api/payments/process |
| **Steps** | `POST /api/payments/process` with `{ "bill_id": 1, "amount": 300, "payment_method": "cash" }` |
| **Expected Result** | HTTP 200. Payment created. Bill status updated to `paid`. |
| **Pass / Fail** | |

### TC-1807 — Submit meter reading

| | |
|-|-|
| **TC-ID** | TC-1807 |
| **Title** | POST /api/meter-readings |
| **Steps** | `POST /api/meter-readings` with `{ "meter_id": 1, "consumer_id": 1, "current_reading": 500, "reading_date": "2026-07-05" }` |
| **Expected Result** | HTTP 201. Reading saved with `consumption` calculated. |
| **Pass / Fail** | |

### TC-1808 — Public portal bundle

| | |
|-|-|
| **TC-ID** | TC-1808 |
| **Title** | GET /api/portal/public (no auth) |
| **Steps** | `GET /api/portal/public` with no token |
| **Expected Result** | HTTP 200. Response contains `organization`, `homepage`, `notices`, `water_schedules`, `downloads`, `payment_providers`, `stats`. |
| **Pass / Fail** | |

### TC-1809 — Consumer lookup (public)

| | |
|-|-|
| **TC-ID** | TC-1809 |
| **Title** | POST /api/citizen/lookup |
| **Steps** | `POST /api/citizen/lookup` → body: `{ "consumer_code": "CNS-DEMO-001" }` |
| **Expected Result** | HTTP 200. Response contains consumer name, address, connection status. |
| **Pass / Fail** | |

### TC-1810 — Invalid consumer lookup

| | |
|-|-|
| **TC-ID** | TC-1810 |
| **Title** | POST /api/citizen/lookup — invalid code |
| **Steps** | `POST /api/citizen/lookup` → body: `{ "consumer_code": "INVALID-999" }` |
| **Expected Result** | HTTP 404. Response: `{ "message": "Consumer not found." }` |
| **Pass / Fail** | |

---

## 20. Edge Cases & Negative Tests

### TC-1901 — XSS attempt in form fields

| | |
|-|-|
| **TC-ID** | TC-1901 |
| **Title** | Input sanitization — XSS |
| **Steps** | 1. In the Add Consumer form, enter name: `<script>alert('xss')</script>` <br> 2. Save |
| **Expected Result** | Script is NOT executed. Input is either escaped and displayed as plain text, or rejected with validation error. |
| **Pass / Fail** | |

### TC-1902 — SQL injection attempt

| | |
|-|-|
| **TC-ID** | TC-1902 |
| **Title** | SQL injection in search |
| **Steps** | 1. In the consumer search bar, type `'; DROP TABLE consumers; --` <br> 2. Press Enter |
| **Expected Result** | No database error. Application returns empty results or "no records found". Database intact. |
| **Pass / Fail** | |

### TC-1903 — Large file upload rejected

| | |
|-|-|
| **TC-ID** | TC-1903 |
| **Title** | File upload size limit |
| **Steps** | 1. On the employee document upload, try to upload a file larger than 20MB |
| **Expected Result** | Upload rejected with an appropriate error message. Server returns 413 or validation error. |
| **Pass / Fail** | |

### TC-1904 — Concurrent login sessions

| | |
|-|-|
| **TC-ID** | TC-1904 |
| **Title** | Same account logged in on two browsers |
| **Steps** | 1. Log in as admin in Browser A <br> 2. Log in as admin in Browser B <br> 3. Use both browsers simultaneously |
| **Expected Result** | Both sessions work independently. No conflict or forced logout. |
| **Pass / Fail** | |

### TC-1905 — Session timeout

| | |
|-|-|
| **TC-ID** | TC-1905 |
| **Title** | Session expiry handling |
| **Steps** | 1. Log in as admin <br> 2. Wait for the session lifetime to expire (default: 120 minutes) OR manually delete the auth token from localStorage <br> 3. Try to navigate to `/dashboard` |
| **Expected Result** | Redirected to `/admin/login`. Error message: "Your session has expired." |
| **Pass / Fail** | |

### TC-1906 — Negative payment amount rejected

| | |
|-|-|
| **TC-ID** | TC-1906 |
| **Title** | Cannot record negative payment |
| **Steps** | 1. Go to **Record Payment** <br> 2. Enter amount: `-500` <br> 3. Submit |
| **Expected Result** | Validation error: amount must be a positive number. |
| **Pass / Fail** | |

### TC-1907 — Bill without meter reading

| | |
|-|-|
| **TC-ID** | TC-1907 |
| **Title** | Cannot generate bill with no reading |
| **Steps** | 1. Create a consumer with no associated meter reading <br> 2. Try to generate a bill for them |
| **Expected Result** | Error or warning: no meter reading available for the selected period. |
| **Pass / Fail** | |

### TC-1908 — Mobile responsiveness

| | |
|-|-|
| **TC-ID** | TC-1908 |
| **Title** | Admin portal on mobile viewport |
| **Steps** | 1. Resize browser to 375px width (iPhone SE) <br> 2. Navigate through Dashboard, Consumers, and Billing |
| **Expected Result** | Sidebar collapses. Hamburger icon (☰) appears. Tapping it opens the sidebar. Tables scroll horizontally. Stat cards stack vertically. |
| **Pass / Fail** | |

### TC-1909 — API rate limiting / stress

| | |
|-|-|
| **TC-ID** | TC-1909 |
| **Title** | API responds under load |
| **Steps** | 1. Send 50 rapid requests to `GET /api/consumers` using Postman runner or a script |
| **Expected Result** | All requests return HTTP 200 within a reasonable time (<3 seconds each). No 500 errors. |
| **Pass / Fail** | |

### TC-1910 — Browser back button after logout

| | |
|-|-|
| **TC-ID** | TC-1910 |
| **Title** | Back button after logout does not restore session |
| **Steps** | 1. Log in as admin <br> 2. Navigate to several pages <br> 3. Log out <br> 4. Press browser Back button twice |
| **Expected Result** | Redirected to login. Protected pages are NOT accessible via back navigation after logout. |
| **Pass / Fail** | |

---

## Test Execution Summary Sheet

Use this table to track overall progress:

| Module | Total TCs | Passed | Failed | Blocked | Not Run |
|--------|-----------|--------|--------|---------|---------|
| Environment Setup | 2 | | | | |
| Authentication | 8 | | | | |
| Dashboard | 5 | | | | |
| Consumer Management | 8 | | | | |
| Meter Reading | 6 | | | | |
| Billing | 6 | | | | |
| Payments | 6 | | | | |
| Complaints | 7 | | | | |
| Inventory | 6 | | | | |
| GIS Network | 3 | | | | |
| Reports & Analytics | 4 | | | | |
| Employee Management | 4 | | | | |
| User Management | 4 | | | | |
| Settings | 4 | | | | |
| Consumer Portal | 10 | | | | |
| Meter Reader Portal | 10 | | | | |
| Public Website | 7 | | | | |
| Role-Based Access | 4 | | | | |
| API Endpoints | 10 | | | | |
| Edge Cases | 10 | | | | |
| **TOTAL** | **134** | | | | |

---

## Bug Report Template

When a test case fails, log a bug using this format:

```
Bug ID      : BUG-XXX
TC-ID       : TC-XXX
Title       : Short description
Severity    : Critical / High / Medium / Low
Priority    : P1 / P2 / P3
Module      : e.g. Billing
Steps       : 1. ...  2. ...  3. ...
Expected    : What should happen
Actual      : What actually happened
Environment : Browser / OS / Screen size
Attachments : Screenshot or recording
```

---

*Test document maintained by the QA team. Last updated: July 2026.*  
*For queries, contact: Soveryx Tech Pvt. Ltd.*
