# Smart Water Management System (SWMS)

<div align="center">
  <h3>🌊 Next-Generation Digital Water Utility & GIS Management Platform</h3>
  <p>An enterprise-grade, full-stack <strong>Laravel 12</strong> & <strong>React 19</strong> application engineered for modern water supply authorities, municipalities, and utility operations.</p>
  
  [![Laravel](https://img.shields.io/badge/Laravel-12.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
  [![React](https://img.shields.io/badge/React-19.x-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.x-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
  [![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
  [![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://php.net)
  [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
</div>

---

## 📖 Executive Overview

**Smart Water Management System (SWMS)** is an end-to-end digital transformation platform designed to automate, streamline, and optimize every operational dimension of water supply utilities. By bridging the gap between field infrastructure, administrative oversight, and citizen engagement, SWMS eliminates revenue leakage, ensures transparent billing, and provides real-time geospatial intelligence over water distribution networks.

The system features seamless bilingual support (**English** & **नेपाली**), multi-gateway online payment integrations (**Esewa**, **Khalti**, **Fonepay**), offline-capable mobile field meter reading with GPS and photo verification, and interactive GIS network mapping.

---

## 🏛️ High-Level System Architecture

SWMS is built on a decoupled, API-first architecture where a high-performance **React 19 + TypeScript** frontend communicates seamlessly with a secure, modular **Laravel 12 REST API** backend powered by **Laravel Sanctum** and **PostgreSQL**.

```mermaid
flowchart TB
    subgraph Users ["👥 System Actors"]
        U1["👨‍💼 Admins & Utility Staff"]
        U2["👷 Field Meter Readers"]
        U3["🏡 Water Consumers"]
        U4["🌐 Public Citizens"]
    end

    subgraph Frontend ["💻 React 19 + TypeScript Frontend (Vite 8)"]
        P1["🏢 Admin Portal (/admin)"]
        P2["📱 Meter Reader App (/meter-reader)"]
        P3["🏠 Consumer Portal (/consumer)"]
        P4["🌍 Public Landing Page (/)"]
    end

    subgraph Backend ["⚙️ Laravel 12 API Engine (PHP 8.2+)"]
        API["🔌 API Router & Sanctum Auth"]
        
        subgraph Modules ["📦 Core Feature Modules"]
            M1["👥 Consumer & GIS"]
            M2["📊 Billing & Tariff"]
            M3["💳 Multi-Gateway Payments"]
            M4["📐 Meter Reading & Sync"]
            M5["🎫 Complaints & Ticketing"]
            M6["📦 Inventory & Warehouse"]
        end
    end

    subgraph Services ["☁️ External Services & Storage"]
        PG[(🗄️ PostgreSQL Database)]
        GW["💸 Payment Gateways (Esewa / Khalti / Fonepay)"]
        SMS["📲 SMS & Email Notification Gateways"]
    end

    U1 --> P1
    U2 --> P2
    U3 --> P3
    U4 --> P4

    P1 & P2 & P3 & P4 <--> API
    API <--> Modules
    Modules <--> PG
    M3 <--> GW
    M2 & M5 <--> SMS
```

---

## 🌟 Comprehensive Feature Matrix

SWMS organizes its capabilities into 12 specialized domain modules under `backend/app/Modules` and `frontend/src/app`, delivering a complete operational suite:

| Feature Module | Icon | Key Capabilities & Visual Highlights |
| :--- | :---: | :--- |
| **Consumer Management** | 👥 | • Digital connection onboarding (Domestic, Commercial, Industrial, Institutional)<br>• Automated unique account and consumer ID numbering (`CON-XXXXX`)<br>• KYC document verification and connection lifecycle tracking |
| **Billing & Tariff Engine** | 📊 | • Multi-tier slab pricing engine with configurable minimum charges and rate-per-unit<br>• Automated monthly bulk bill generation with usage, service, and penalty calculations<br>• Real-time due date enforcement and automatic late fee assessment |
| **Multi-Gateway Payments** | 💳 | • Seamless out-of-the-box integration with **Esewa**, **Khalti**, and **Fonepay**<br>• POS and cash counter collection modules for office walk-in payments<br>• Cryptographically signed webhook callbacks and instant downloadable PDF receipts |
| **Field Meter Reading** | 📐 | • Mobile-first, progressive web app (PWA) interface for field technicians<br>• Mandatory photo capture of physical dials and GPS coordinates for audit trails<br>• **Offline-First Storage** with automated batch synchronization upon network restoration |
| **Complaints & Ticketing** | 🎫 | • Public citizen ticket lookup and logged-in consumer complaint filing<br>• Categorized issue routing (No Water, Low Pressure, Pipeline Leakage, Billing Disputes)<br>• SLA tracking, technician assignment, resolution notes, and customer satisfaction logs |
| **GIS Pipeline Mapping** | 🗺️ | • Interactive geospatial visualization of water distribution networks and zones<br>• Pipeline tracking (valves, junctions, treatment plants, consumer connection points)<br>• Spatial query support for leak impact analysis and zone maintenance scheduling |
| **Inventory & Warehouse** | 📦 | • Stock management for water meters, pipes, fittings, valves, and repair equipment<br>• Purchase orders, supplier tracking, stock issuance to technicians, and low-stock alerts<br>• Audit logs for asset depreciation and material consumption |
| **Analytics & Reporting** | 📈 | • Executive dashboards showing daily revenue collection, unpaid arrears, and consumption trends<br>• Exportable compliance reports in Excel/CSV and print-ready PDF formats<br>• Water loss and Non-Revenue Water (NRW) analytical breakdowns |
| **Role-Based Security** | 🔐 | • Granular Role-Based Access Control (**RBAC**) powered by Laravel Sanctum<br>• Dedicated security scopes for Super Admins, Branch Managers, Cashiers, Readers, and Citizens<br>• Session management, rate limiting, and brute-force protection |
| **Bilingual Interface** | 🌐 | • Native bilingual UI switching between **English** and **नेपाली (Nepali)**<br>• Localized billing statements, SMS alerts, and citizen portal instructions |

---

## 🔄 System Workflows & Interactive Flowcharts

### 1. User Authentication & Role Routing Workflow
When any user accesses the SWMS platform, their credentials and active account status are cryptographically verified before routing them to their role-specific portal.

```mermaid
flowchart TD
    Start(["🚀 User Visits SWMS Portal"]) --> Login["🔐 Enter Credentials (Email & Password)"]
    Login --> API["POST /api/auth/login"]
    API --> Validate{"🔍 Credentials & Account Active?"}
    
    Validate -- No --> Err["❌ Return 401 Unauthorized / Display Error Alert"]
    Validate -- Yes --> Token["🔑 Generate Secure Laravel Sanctum Token"]
    
    Token --> Role{"👔 Evaluate User Role"}
    
    Role -- "Super Admin / Admin / Staff" --> AdminDash["🏢 Admin Portal Dashboard (/admin/dashboard)"]
    Role -- "Meter Reader" --> ReaderDash["📱 Meter Reader Field App (/meter-reader)"]
    Role -- "Consumer" --> ConsumerDash["🏠 Consumer Dashboard (/consumer/dashboard)"]
```

---

### 2. Automated Billing & Tariff Calculation Engine
SWMS calculates monthly water charges using an automated multi-tier slab algorithm that evaluates consumption deltas against assigned tariff schedules.

```mermaid
flowchart TD
    Submit["📝 Field Reading Submitted"] --> StoreReading["💾 Save MeterReading Record"]
    StoreReading --> UpdateMeter["🔄 Update Meter current_reading"]
    UpdateMeter --> TriggerBill["⚡ Admin Trigger: POST /api/bills/generate"]
    
    TriggerBill --> FetchData["📥 Fetch Active Meter & Latest Reading"]
    FetchData --> FetchTariff["📋 Fetch Active Tariff by Connection Type"]
    
    FetchTariff --> CalcCons["🧮 Calculate Consumption = Current - Previous Reading"]
    CalcCons --> CalcUsage["💵 Calculate Usage Charge = max(Min Charge, Consumption × Rate)"]
    CalcUsage --> CalcTotal["💰 Calculate Total = Usage Charge + Service Charge + Penalties"]
    
    CalcTotal --> CreateBill["📄 Create Bill Record (Status: UNPAID)"]
    CreateBill --> Notify["📲 Queue SMS & Email Alert to Consumer"]
    Notify --> Portal["🌐 Bill Available in Consumer & Admin Portals"]
```

---

### 3. Field Meter Reading & Batch Offline Synchronization
Designed for remote utility zones with spotty cellular coverage, the Meter Reader app operates offline and batch-syncs data once network connectivity is restored.

```mermaid
sequenceDiagram
    autonumber
    actor Reader as 👷 Field Meter Reader
    participant App as 📱 Mobile App (Offline Capable)
    participant Cache as 💾 Local Storage Cache
    participant API as ⚡ Laravel API Server
    participant DB as 🗄️ PostgreSQL Database

    Reader->>App: Open App & Search Consumer Code
    App->>Reader: Display Consumer Details & Previous Reading
    Reader->>App: Input Current Reading, Date & Capture Photo/GPS
    
    alt 🌐 Online Mode (Cellular / WiFi Available)
        App->>API: POST /api/meter-readings (Single Record)
        API->>DB: Validate & Insert Reading (source: 'web')
        DB-->>API: Success Confirmation
        API-->>App: 201 Created (Reading ID)
        App-->>Reader: ✅ "Reading Saved Successfully"
    else 📴 Offline Mode (No Internet Connection)
        App->>Cache: Save Reading to Local Queue (Status: PENDING)
        Cache-->>App: Queued in Browser/Device Memory
        App-->>Reader: 💾 "Saved Offline. Ready for Batch Sync."
    end
    
    Note over Reader,App: Later: Reader returns to Office or WiFi Zone
    Reader->>App: Click "Sync All Offline Readings"
    App->>Cache: Retrieve All Queued Readings Array
    Cache-->>App: Return Array of Readings
    App->>API: POST /api/meter-readings/sync (Batch Array)
    API->>DB: Validate & Batch Insert (source: 'pos', is_synced: true)
    DB-->>API: Return "{N} readings synced successfully"
    API-->>App: Batch Sync Complete
    App->>Cache: Clear Uploaded Local Queue
    App-->>Reader: 🎉 "All Readings Synced with Central Server"
```

---

### 4. Multi-Gateway Online Payment Processing
SWMS provides direct checkout flows with Nepal's leading digital wallets, ensuring instant settlement and automated accounting reconciliations.

```mermaid
sequenceDiagram
    autonumber
    actor Consumer as 🏡 Water Consumer
    participant Portal as 💻 Consumer Portal
    participant API as ⚡ SWMS Backend API
    participant GW as 💸 Payment Gateway (Esewa/Khalti/Fonepay)
    participant DB as 🗄️ PostgreSQL Database

    Consumer->>Portal: View Unpaid Bill & Click "Pay Now"
    Portal->>Consumer: Display Payment Gateways (Esewa / Khalti / Fonepay)
    Consumer->>Portal: Select Gateway & Confirm Amount
    Portal->>API: POST /api/payments/process {bill_id, gateway}
    API->>DB: Verify Bill Status & Create Pending Transaction
    API-->>Portal: Return Gateway Redirect URL & Merchant Credentials
    Portal->>GW: Redirect Consumer to Secure Gateway Checkout
    Consumer->>GW: Enter Wallet Credentials / Bank OTP & Authorize
    
    alt ✅ Transaction Successful
        GW-->>Portal: Redirect to Callback URL (status: SUCCESS, ref_code)
        Portal->>API: POST /api/payments/callback (Verify Cryptographic Signature)
        API->>GW: Server-to-Server Verification API Call
        GW-->>API: Verified 100% Authentic
        API->>DB: Update Bill (Status: PAID, due: 0) & Save Payment Record
        API-->>Portal: Success Confirmation
        Portal-->>Consumer: 🎉 Display Official Receipt & Download PDF Invoice
    else ❌ Transaction Failed / Declined
        GW-->>Portal: Redirect to Callback URL (status: FAILED)
        Portal->>API: Report Transaction Failure
        API->>DB: Mark Transaction as FAILED
        Portal-->>Consumer: ❌ "Payment Failed. Please Retry or Use Another Method."
    end
```

---

### 5. Complaint Management & SLA Ticketing Lifecycle
From initial reporting to field dispatch and citizen verification, every service request is tracked through a structured state machine.

```mermaid
stateDiagram-v2
    [*] --> PENDING: 📝 Consumer / Citizen Files Complaint (TKT-XXXXX)
    
    PENDING --> IN_PROGRESS: 👨‍💼 Admin Reviews & Assigns to Field Technician
    IN_PROGRESS --> RESOLVED: 👷 Technician Investigates & Submits Resolution Notes
    
    RESOLVED --> CLOSED: 🏡 Consumer Verifies & Confirms Satisfaction
    RESOLVED --> IN_PROGRESS: ❌ Consumer Not Satisfied (Ticket Reopened)
    
    CLOSED --> [*]: 🗄️ Case Archived in System History
```

---

### 6. Complete Consumer Lifecycle Journey
A holistic end-to-end view of how water consumers interact with the utility month after month.

```mermaid
flowchart TD
    Reg["📝 Step 1: Connection Onboarding & KYC"] --> Connect["🚰 Step 2: Water Meter Installed & GIS Mapped"]
    Connect --> Read["👷 Step 3: Monthly Field Meter Reading Recorded"]
    Read --> Bill["📄 Step 4: Automated Monthly Bill Generated"]
    Bill --> Pay["💳 Step 5: Online/Offline Payment Processed"]
    Pay --> Loop["🔄 Step 6: Next Billing Cycle Begins"]
    
    Bill -.-> Late["⚠️ Overdue Payment Detected?"]
    Late -.-> Penalty["💵 Late Fee / Penalty Applied"]
    Penalty -.-> Pay
    
    Connect -.-> Issue["❓ Service Issue / Leakage / Billing Dispute?"]
    Issue -.-> Ticket["🎫 Ticket Filed & Assigned to Staff"]
    Ticket -.-> Fix["✅ Issue Resolved & Consumer Notified"]
```

---

## 🔐 Role-Based Access Control (RBAC) Matrix

SWMS strictly segregates access privileges across five distinct user roles:

| Module / Action | Super Admin | Admin | Utility Staff | Meter Reader | Consumer | Public Citizen |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **System Settings & Config** | 🟢 Full Access | 🟡 View Only | 🔴 Denied | 🔴 Denied | 🔴 Denied | 🔴 Denied |
| **User & Employee Management**| 🟢 Full Access | 🟢 Manage Staff | 🔴 Denied | 🔴 Denied | 🔴 Denied | 🔴 Denied |
| **Consumer Management** | 🟢 Full Access | 🟢 Full Access | 🟢 Create / Edit | 🟡 View Assigned | 🟡 View Own | 🔴 Denied |
| **Meter Reading Submission** | 🟢 Full Access | 🟢 Full Access | 🟢 Full Access | 🟢 Field Submit | 🔴 Denied | 🔴 Denied |
| **Bill Generation & Tariff** | 🟢 Full Access | 🟢 Full Access | 🟡 Generate Only| 🔴 Denied | 🟡 View Own | 🟡 Lookup By Code |
| **Payment Counter (POS)** | 🟢 Full Access | 🟢 Full Access | 🟢 Collect Cash | 🟢 Collect Field| 🟢 Pay Online | 🟢 Pay Online |
| **Complaint Management** | 🟢 Full Access | 🟢 Assign/Resolve| 🟢 Update Status| 🟢 Report Issue| 🟢 Create/Track | 🟢 File Public |
| **GIS Network Mapping** | 🟢 Full Access | 🟢 Full Access | 🟡 View / Plot | 🟡 View Maps | 🔴 Denied | 🔴 Denied |
| **Inventory & Stock** | 🟢 Full Access | 🟢 Full Access | 🟡 Issue Stock | 🔴 Denied | 🔴 Denied | 🔴 Denied |
| **Reports & Analytics** | 🟢 Full Access | 🟢 Full Access | 🟡 Export Basic | 🔴 Denied | 🔴 Denied | 🔴 Denied |

---

## 🛠️ Technology Stack & Engineering Standards

### Backend Architecture (`backend/`)
* **Framework:** Laravel 12 (PHP 8.2+)
* **Authentication:** Laravel Sanctum (Stateful Cookie & Stateless API Tokens)
* **Database:** PostgreSQL 16+ with ACID compliance and spatial extensions
* **Testing:** PHPUnit 11 with 100+ automated feature and unit assertions
* **Asset Pipeline:** Vite for backend administrative scaffolding

### Frontend Architecture (`frontend/`)
* **Core:** React 19 + TypeScript 5
* **Build System:** Vite 8 (Ultra-fast Hot Module Replacement)
* **State Management:** Redux Toolkit & RTK Query
* **Routing:** React Router DOM v7 with role-guarded middleware
* **Styling:** Tailwind CSS 4 with custom utility tokens and dark/light design systems
* **Icons & UI Components:** Lucide React, Radix UI primitives, and Framer Motion

---

## 🚀 Local Development Setup

Follow these steps to spin up the full SWMS stack on your local machine.

### 📋 Prerequisites
* **PHP:** 8.2 or higher (with `pdo_pgsql`, `mbstring`, `exif`, `pcntl`, `bcmath`, `gd` extensions)
* **Composer:** 2.x
* **Node.js:** 20.x or higher & **npm**
* **Database:** PostgreSQL 16+ or MySQL 8.0+

### 1️⃣ Backend Setup (Laravel API)
```bash
# Navigate to backend directory
cd backend

# Install PHP dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application encryption key
php artisan key:generate

# Configure your database settings in .env, then run migrations and seeders
php artisan migrate --seed

# Start the Laravel API server (runs on port 8000)
php artisan serve --host=127.0.0.1 --port=8000
```

### 2️⃣ Frontend Setup (React 19 + Vite 8)
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start the Vite development server (runs on port 5173)
npm run dev -- --host 127.0.0.1 --port 5173
```

> **Note:** The Vite dev server is automatically configured to proxy all `/api` requests to `http://127.0.0.1:8000`, eliminating CORS issues during development.

---

## 🧪 Validation & Testing Commands

To ensure codebase integrity and prevent regression, run the automated verification suites:

```bash
# Execute Backend PHPUnit Test Suite
cd backend
php artisan test

# Execute Frontend Type-Checking, Linting & Production Build
cd frontend
npm run lint
npm run build
```

---

## 📚 Comprehensive Documentation Index

SWMS includes an exhaustive suite of engineering, deployment, and operational manuals located in the workspace root:

* 📖 **[User Manual](file:///z:/SWMS/USER_MANUAL.md):** Complete step-by-step operational guide covering all portals for Administrators, Cashiers, Meter Readers, and Citizens.
* 🔄 **[System Workflows & Flowcharts](file:///z:/SWMS/WORKFLOWS.md):** Deep-dive technical documentation of all system state machines, API payloads, and sequence diagrams.
* 🚀 **[Production Deployment Guide](file:///z:/SWMS/DEPLOYMENT.md):** Instructions for deploying SWMS on Linux (Ubuntu/Debian) production servers with Nginx, PHP-FPM, SSL, and background workers.
* 🌐 **[cPanel / Shared Hosting Guide](file:///z:/SWMS/DEPLOYMENT_CPANEL.md):** Tailored guide for deploying SWMS on cPanel or shared hosting environments.
* 🏢 **[Multi-Tenancy Architecture Analysis](file:///z:/SWMS/MULTI_TENANCY_ANALYSIS.md):** Engineering roadmap and database strategy for scaling SWMS into a multi-tenant SaaS platform across hundreds of water utilities.
* 🧪 **[Test Cases & Quality Assurance](file:///z:/SWMS/TEST_CASES.md):** End-to-end test scenarios, acceptance criteria, and edge-case validation logs.

---

<div align="center">
  <p>Engineered with ❤️ for Digital Water Management & Utility Excellence.</p>
  <p>© 2026 Smart Water Management System (SWMS). All Rights Reserved.</p>
</div>
