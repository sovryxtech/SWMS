# SWMS Multi-Tenancy SaaS Architecture & Isolation Analysis

<div align="center">
  <h3>🏢 Enterprise Architectural Blueprint for Multi-Municipality Scaling</h3>
  <p>Technical evaluation, database schema evolution, and engineering roadmap for migrating SWMS from a single-tenant organization model to a true multi-tenant SaaS platform.</p>
  
  [![Status](https://img.shields.io/badge/Current%20State-Partially%20Ready%20(Single%20Tenant)-yellow?style=for-the-badge&logo=laravel&logoColor=white)](#-current-state-assessment--gap-analysis)
  [![Target](https://img.shields.io/badge/Target%20State-Multi--Tenant%20SaaS%20Isolated-007ACC?style=for-the-badge&logo=googlecloud&logoColor=white)](#-target-multi-tenant-saas-architecture)
  [![Roadmap](https://img.shields.io/badge/Roadmap-4%20Engineering%20Phases-28A745?style=for-the-badge&logo=roadmap&logoColor=white)](#-4-phase-engineering-migration-roadmap)
</div>

---

## 📊 Executive Summary & Readiness Scorecard

| Architectural Pillar | Current Readiness Status | Visual Assessment | Technical Details & Gaps |
| :--- | :---: | :---: | :--- |
| **Organization Branding & Config**| 🟢 **100% Ready** | `[██████████]` | `organizations` and 10+ settings tables (`homepage_settings`, `seo_settings`, etc.) exist. |
| **Role-Based Security (RBAC)** | 🟢 **100% Ready** | `[██████████]` | `SuperAdmin`, `Admin`, `BillingStaff`, `MeterReader`, and `Citizen` roles exist. |
| **Database Tenant Isolation** | 🔴 **0% Ready** | `[..........]` | Core operational tables (`users`, `consumers`, `bills`, `meters`) lack `organization_id` foreign keys. |
| **Runtime Tenant Scoping** | 🔴 **0% Ready** | `[..........]` | No global Eloquent scopes or middleware to auto-filter SQL queries by tenant. |
| **Subdomain / Host Identification**| 🔴 **0% Ready** | `[..........]` | No dynamic tenant routing (e.g., `office-a.swms.com`). |

---

## 🏛️ Architectural Comparison: Current vs. Target SaaS State

### ⚠️ Current State: Single-Tenant Shared Database
Currently, SWMS operates as a single-utility installation where all data resides in shared tables without organization ownership keys.

```mermaid
flowchart TB
    subgraph SingleTenant ["⚠️ Current Architecture: Single Organization Shared Pool"]
        Org["🏢 Hardcoded Organization Instance (Single Utility)"]
        
        subgraph UnscopedData ["🔓 Unscoped Core Database Tables (No org_id)"]
            Users[(👥 Users Table)]
            Consumers[(🏡 Consumers Table)]
            Meters[(🎛️ Meters Table)]
            Bills[(📄 Bills Table)]
            Payments[(💳 Payments Table)]
        end
    end

    Org --- UnscopedData
    Users & Consumers & Meters & Bills & Payments --- Access["❌ Result: Cross-utility data visibility if shared"]
```

---

### 🌟 Target State: True Multi-Tenant SaaS Isolation
In the target SaaS architecture, a Super Admin manages the global platform, while each utility/municipality operates within a strictly isolated data silo governed by `organization_id` foreign keys and Eloquent global scopes.

```mermaid
flowchart TB
    subgraph Platform ["🌐 Global SaaS Platform Layer"]
        SuperAdmin["👨‍💻 Platform Super Admin Panel (/super-admin)"]
        GlobalDB[(🗄️ Global Organizations & SaaS Billing Table)]
    end

    subgraph Tenants ["🏢 Isolated Tenant Utility Silos (scoped by organization_id)"]
        subgraph Tenant1 ["🌊 Municipality A (office-a.swms.gov.np)"]
            T1_Admin["👔 Utility A Admin"]
            T1_Data[(📦 Utility A Data:\nUsers, Consumers, Bills, Meters)]
        end

        subgraph Tenant2 ["🌊 Municipality B (office-b.swms.gov.np)"]
            T2_Admin["👔 Utility B Admin"]
            T2_Data[(📦 Utility B Data:\nUsers, Consumers, Bills, Meters)]
        end

        subgraph Tenant3 ["🌊 Municipality C (office-c.swms.gov.np)"]
            T3_Admin["👔 Utility C Admin"]
            T3_Data[(📦 Utility C Data:\nUsers, Consumers, Bills, Meters)]
        end
    end

    SuperAdmin -->|Manages Subscriptions & Tenants| GlobalDB
    GlobalDB ===>|Spawns & Isolates| Tenant1 & Tenant2 & Tenant3
    
    T1_Admin --> T1_Data
    T2_Admin --> T2_Data
    T3_Admin --> T3_Data

    T1_Data -.-|❌ 100% Cryptographic & SQL Isolation| T2_Data
    T2_Data -.-|❌ Zero Cross-Tenant Access| T3_Data
```

---

## 🗄️ Database Schema Isolation Plan (Entity-Relationship Matrix)

To achieve strict tenant isolation, the following entity-relationship modifications must be executed via Laravel database migrations:

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ USERS : "has many (scopes)"
    ORGANIZATIONS ||--o{ CONSUMERS : "owns"
    ORGANIZATIONS ||--o{ METERS : "manages"
    ORGANIZATIONS ||--o{ BILLS : "generates"
    ORGANIZATIONS ||--o{ PAYMENTS : "collects"
    ORGANIZATIONS ||--o{ COMPLAINTS : "resolves"

    ORGANIZATIONS {
        bigint id PK
        string name
        string subdomain UK
        string license_key
        boolean is_active
    }

    USERS {
        bigint id PK
        bigint organization_id FK
        string email
        string role
    }

    CONSUMERS {
        bigint id PK
        bigint organization_id FK
        string consumer_code UK
        string name
    }

    BILLS {
        bigint id PK
        bigint organization_id FK
        bigint consumer_id FK
        decimal total_amount
    }
```

---

## 🚀 4-Phase Engineering Migration Roadmap

```mermaid
flowchart LR
    P1["🛠️ Phase 1:\nDatabase Schema\nForeign Keys"] --> P2["🛡️ Phase 2:\nEloquent Global\nScopes & Middleware"]
    P2 --> P3["🌐 Phase 3:\nSubdomain Routing\n& Host Identification"]
    P3 --> P4["🏢 Phase 4:\nSuper Admin SaaS\nManagement Portal"]
```

### 🛠️ Phase 1: Database Schema Evolution (Estimated Effort: 15 Hours)
1. **Add `organization_id` to `users` table:**
   ```php
   Schema::table('users', function (Blueprint $table) {
       $table->foreignId('organization_id')->nullable()->after('id')->constrained()->nullOnDelete();
       $table->index('organization_id');
   });
   ```
2. **Cascade `organization_id` across all operational tables:**
   * Apply foreign keys and database indexes to: `consumers`, `meters`, `meter_readings`, `bills`, `payments`, `complaints`, `assets`, `inventory_items`, `employees`, `gis_locations`, and `audit_logs`.

### 🛡️ Phase 2: Application Layer Isolation (Estimated Effort: 15 Hours)
1. **Implement Tenant Global Scope (`app/Scopes/TenantScope.php`):**
   ```php
   class TenantScope implements Scope
   {
       public function apply(Builder $builder, Model $model)
       {
           if (auth()->check() && auth()->user()->organization_id) {
               $builder->where($model->getTable() . '.organization_id', auth()->user()->organization_id);
           }
       }
   }
   ```
2. **Attach Global Scope to Base Eloquent Model:** Ensure all domain models automatically inherit `TenantScope` so developer queries never accidentally leak cross-tenant records.

### 🌐 Phase 3: Tenant Identification & Subdomain Routing (Estimated Effort: 10 Hours)
1. **Subdomain Resolution Middleware (`app/Http/Middleware/ResolveTenant.php`):**
   * Extract hostname prefix (e.g., `office-a` from `office-a.swms.gov.np`).
   * Lookup organization in cache/database and bind tenant context to the application container (`app()->instance('currentTenant', $org)`).

### 🏢 Phase 4: Super Admin Platform Panel (Estimated Effort: 15 Hours)
1. **Scaffold `/super-admin` Dashboard:**
   * Tenant onboarding wizard (create organization, generate subdomain, seed default admin).
   * Cross-municipality analytical aggregation (total revenue across all tenants, total active meters).
   * Subscription, license key, and module toggling per tenant.

---

## 🧪 Verification & QA Testing Protocol

To verify whether your installation is currently single-tenant or multi-tenant isolated, execute the following diagnostic test:

```mermaid
sequenceDiagram
    autonumber
    actor Tester as 🧪 QA Engineer
    participant DB as 🗄️ Database (Tinker)
    participant API as ⚡ SWMS API
    participant UI as 💻 Frontend Portal

    Tester->>DB: Seed 2 Organizations (Org A & Org B)
    Tester->>DB: Create User 1 in Org A & User 2 in Org B
    Tester->>DB: Create Consumer X in Org A & Consumer Y in Org B
    
    Tester->>UI: Login as User 1 (Org A Admin)
    UI->>API: GET /api/consumers
    
    alt ⚠️ Single-Tenant State (Current)
        API->>DB: SELECT * FROM consumers; (No WHERE filter)
        DB-->>API: Returns BOTH Consumer X and Consumer Y
        API-->>UI: ❌ FAILURE: User 1 sees Org B's private data!
    else 🌟 Multi-Tenant SaaS State (Target)
        API->>DB: SELECT * FROM consumers WHERE organization_id = 1;
        DB-->>API: Returns ONLY Consumer X
        API-->>UI: ✅ SUCCESS: 100% Data Isolation Confirmed!
    end
```

---
<div align="center">
  <p>Multi-Tenancy Engineering Roadmap — Smart Water Management System</p>
</div>
