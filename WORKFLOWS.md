# SWMS System Workflows & Flowcharts

<div align="center">
  <h3>🌊 Smart Water Management System — Enterprise Technical Workflows</h3>
  <p>Comprehensive visual state machines, sequence diagrams, and decision matrices for all core utility operations.</p>
  
  [![Workflows](https://img.shields.io/badge/Workflows-8%20Core%20Flows-007ACC?style=for-the-badge&logo=diagrams-dotnet&logoColor=white)](#summary-of-all-workflows)
  [![Specification](https://img.shields.io/badge/Specification-Mermaid.js-FF6600?style=for-the-badge&logo=mermaid&logoColor=white)](https://mermaid.js.org)
</div>

---

## Table of Contents
1. [User Authentication Workflow](#1-user-authentication-workflow)
2. [Billing & Payment Workflow](#2-billing--payment-workflow)
3. [Meter Reading Field Workflow](#3-meter-reading-field-workflow)
4. [Complaint Management Workflow](#4-complaint-management-workflow)
5. [Complete Consumer Lifecycle Journey](#5-complete-consumer-lifecycle-journey)
6. [Data Synchronization Flow](#6-data-synchronization-flow)
7. [Role-Based Access Control Flow](#7-role-based-access-control-flow)
8. [Payment Gateway Integration Flow](#8-payment-gateway-integration-flow)
9. [Summary of All Workflows](#summary-of-all-workflows)

---

## 1. USER AUTHENTICATION WORKFLOW

This workflow outlines how users (Administrators, Staff, Meter Readers, and Consumers) authenticate with the backend via Laravel Sanctum, and how the frontend routes them based on their evaluated role permissions.

```mermaid
flowchart TD
    Start(["🚀 User Visits SWMS Portal"]) --> PortalChoice{"👤 Select User Portal"}
    
    PortalChoice -- "Admin / Staff" --> AdminLogin["🏢 /admin/login"]
    PortalChoice -- "Water Consumer" --> ConsumerLogin["🏠 /consumer/login or /consumer/register"]
    PortalChoice -- "Field Meter Reader" --> ReaderLogin["👷 /meter-reader/login"]
    
    AdminLogin & ConsumerLogin & ReaderLogin --> Creds["🔐 Enter Credentials (Email & Password)"]
    Creds --> API["POST /api/auth/login or /register"]
    
    API --> ValidateDB{"🔍 Credentials & DB Record Valid?"}
    
    ValidateDB -- "No (Invalid Email/Password)" --> Err1["❌ Return 401 Unauthorized / Show Error Alert"]
    ValidateDB -- "Yes" --> StatusCheck{"🛑 Is Account Active & Verified?"}
    
    StatusCheck -- "No (Deactivated / Suspended)" --> Err2["❌ Return 403 Forbidden: Account Suspended"]
    StatusCheck -- "Yes" --> GenToken["🔑 Generate Laravel Sanctum Token (Stateful/Stateless)"]
    
    GenToken --> StoreToken["💾 Store Token in Cookie / LocalStorage"]
    StoreToken --> RoleCheck{"👔 Evaluate User Role Attribute"}
    
    RoleCheck -- "SUPER_ADMIN / ADMIN / STAFF" --> AdminDash["📈 Admin Dashboard (/admin/dashboard)"]
    RoleCheck -- "CONSUMER" --> ConsumerDash["💧 Consumer Dashboard (/consumer/dashboard)"]
    RoleCheck -- "METER_READER" --> ReaderDash["📱 Reader Field Portal (/meter-reader)"]
    
    AdminDash & ConsumerDash & ReaderDash --> End(["✅ Authenticated Session Established"])
```

### 📋 Authentication Specifications
* **Token Standard:** Laravel Sanctum personal access tokens with role-scoped capabilities.
* **Session Security:** Automatic token revocation on password reset or account suspension.
* **Rate Limiting:** Maximum 5 failed login attempts per minute per IP address before temporary lockout.

---

## 2. BILLING & PAYMENT WORKFLOW

This workflow covers the automated calculation of monthly water bills based on consumption slab rates, and the subsequent payment settlement lifecycle.

```mermaid
flowchart TD
    ReadingSubmitted["📝 Meter Reading Saved in DB"] --> UpdateReading["🔄 Update Meter current_reading & last_reading_date"]
    UpdateReading --> Trigger["⚡ Admin Trigger: POST /api/bills/generate"]
    
    Trigger --> FetchConsumer["📥 Fetch Active Consumer & Connected Meters"]
    FetchConsumer --> MeterCheck{"🎛️ Active Meter Present?"}
    
    MeterCheck -- "No" --> ErrMeter["❌ Abort: No Active Meter Assigned"]
    MeterCheck -- "Yes" --> FetchTariff["📋 Fetch Active Tariff Schedule by Connection Type"]
    
    FetchTariff --> TariffCheck{"📑 Valid Tariff Schedule Found?"}
    TariffCheck -- "No" --> ErrTariff["❌ Abort: Missing Tariff Configuration"]
    TariffCheck -- "Yes" --> CalcCons["🧮 Calculate Consumption = Current Reading - Previous Reading"]
    
    CalcCons --> CalcSlab["💵 Apply Slab Pricing Engine: max(Min Charge, Units × Rate)"]
    CalcSlab --> AddService["➕ Add Service Charges, Meter Rent & Overdue Arrears"]
    AddService --> CreateBill["📄 Create Bill Record (Status: UNPAID, Due Date: +15 Days)"]
    
    CreateBill --> QueueAlerts["📲 Queue SMS & Email Notifications: 'New Bill Available'"]
    QueueAlerts --> Display["🌐 Display in Consumer & Admin Portals (/consumer/bills)"]
    
    Display --> ConsumerAction{"💳 Consumer Payment Decision"}
    
    ConsumerAction -- "Pay Later (Overdue)" --> LateCheck{"⏳ Past Due Date?"}
    LateCheck -- "Yes" --> ApplyPenalty["⚠️ Apply Late Fee / Penalty Schedule"]
    LateCheck -- "No" --> Wait["⏳ Remain Unpaid (No Penalty)"]
    ApplyPenalty & Wait --> ConsumerAction
    
    ConsumerAction -- "Click Pay Now" --> SelectGateway["🏛️ Select Payment Gateway (Esewa / Khalti / Fonepay / Office POS)"]
    SelectGateway --> ProcessPay["⚡ Process Transaction via Gateway API"]
    
    ProcessPay --> PaySuccess{"✅ Transaction Successful?"}
    PaySuccess -- "No (Declined/Failed)" --> ErrPay["❌ Payment Failed: Notify User to Retry"]
    ErrPay --> ConsumerAction
    
    PaySuccess -- "Yes" --> UpdateBill["✅ Update Bill: Status = PAID, due_amount = 0, paid_at = now()"]
    UpdateBill --> SaveReceipt["🧾 Generate Payment Record & Cryptographic Receipt"]
    SaveReceipt --> NotifyPaid["📲 Send Payment Receipt Confirmation via SMS/Email"]
    NotifyPaid --> EndBill(["🎉 Billing & Settlement Cycle Closed"])
```

### 💵 Slab Pricing Engine Formula
$$\text{Total Bill} = \max(\text{Minimum Charge}, \sum (\text{Units in Slab}_i \times \text{Rate}_i)) + \text{Service Charge} + \text{Arrears} + \text{Penalties}$$

---

## 3. METER READING FIELD WORKFLOW

This sequence diagram details field operations where meter readers capture dial readings and photographs in remote locations, supporting both real-time API submissions and offline batch synchronization.

```mermaid
sequenceDiagram
    autonumber
    actor Reader as 👷 Field Meter Reader
    participant App as 📱 Mobile App / PWA
    participant Cache as 💾 Device Local Storage
    participant API as ⚡ Laravel REST API
    participant DB as 🗄️ PostgreSQL Database

    Reader->>App: Login & Open Route (/meter-reader)
    Reader->>App: Search Consumer Code (e.g., CON-10025)
    App->>API: GET /api/consumers/search?code=CON-10025
    API->>DB: Query Consumer & Latest Meter Reading
    DB-->>API: Return Consumer Profile & Previous Reading (1000 Units)
    API-->>App: Display Consumer Info & Last Reading
    
    Reader->>App: Input Current Reading (e.g., 1050), Date & Capture Dial Photo
    Reader->>App: Click "Submit Reading"
    
    alt 🌐 Online Mode (Network Available)
        App->>API: POST /api/meter-readings (Payload + Photo + GPS)
        API->>DB: Validate Reading (Current >= Previous)
        DB-->>API: Validation OK
        API->>DB: Insert MeterReading (consumption: 50, source: 'web')
        API->>DB: Update Meter Table (current_reading: 1050)
        DB-->>API: Transaction Committed
        API-->>App: 201 Created (Success Message + Reading ID)
        App-->>Reader: ✅ "Reading Saved & Synced Successfully"
    else 📴 Offline Mode (No Internet Access)
        App->>Cache: Save Reading Payload in Local Queue (Status: PENDING)
        Cache-->>App: Stored locally in IndexedDB / LocalStorage
        App-->>Reader: 💾 "Saved Offline. Ready for Batch Upload."
    end
    
    Note over Reader,App: End of Shift: Reader connects to Office WiFi / 4G
    Reader->>App: Open Sync Queue & Click "Sync All Offline Readings"
    App->>Cache: Retrieve All Pending Readings Array
    Cache-->>App: Return Array of 25 Queued Readings
    App->>API: POST /api/meter-readings/sync {readings: [...]}
    
    loop For Each Queued Reading
        API->>DB: Validate Consumer, Meter & Reading Values
        API->>DB: Insert Record (source: 'pos', is_synced: true, synced_at: now)
        API->>DB: Update Meter current_reading
    end
    
    DB-->>API: Batch Commit Successful
    API-->>App: Return 200 OK: "25 Readings Synced Successfully"
    App->>Cache: Clear Uploaded Records from Local Queue
    App-->>Reader: 🎉 "All Field Readings Synced with Central Database"
```

---

## 4. COMPLAINT MANAGEMENT WORKFLOW

The complaint management state machine tracks citizen grievances from ticket creation through technician investigation and final citizen verification.

```mermaid
stateDiagram-v2
    [*] --> PENDING: 📝 Citizen / Consumer Files Complaint (POST /api/complaints)
    
    state PENDING {
        [*] --> TicketGenerated: Assign Unique ID (TKT-XXXXX)
        TicketGenerated --> NotifyStaff: Alert Admin Dashboard
    }
    
    PENDING --> IN_PROGRESS: 👨‍💼 Admin Reviews & Assigns to Field Technician
    
    state IN_PROGRESS {
        [*] --> TechDispatched: Technician Receives SMS/Email Alert
        TechDispatched --> FieldInvestigation: Visit Location & Inspect Infrastructure
        FieldInvestigation --> RepairExecuted: Fix Pipeline / Meter / Valve
    }
    
    IN_PROGRESS --> RESOLVED: 👷 Technician Submits Resolution Notes (PUT /resolve)
    
    state RESOLVED {
        [*] --> AlertConsumer: SMS/Email "Your issue has been resolved"
        AlertConsumer --> CitizenVerification: Consumer Inspects Water Service
    }
    
    RESOLVED --> CLOSED: 🏡 Consumer Confirms Satisfaction (PUT /close)
    RESOLVED --> IN_PROGRESS: ❌ Consumer Not Satisfied (Reopen Ticket with Feedback)
    
    CLOSED --> [*]: 🗄️ Case Archived in Historical Logs
```

---

## 5. COMPLETE CONSUMER LIFECYCLE JOURNEY

This flowchart presents the continuous operational loop of a water consumer from initial KYC onboarding through years of monthly service cycles.

```mermaid
flowchart TD
    Step1["📝 Step 1: Registration & KYC Onboarding"] --> Step2["🚰 Step 2: Connection Approved & Meter Installed"]
    Step2 --> Step3["📐 Step 3: Monthly Field Meter Reading (Day 25-30)"]
    Step3 --> Step4["📄 Step 4: Automated Monthly Bill Generation (Day 1-5)"]
    Step4 --> Step5["💳 Step 5: Consumer Bill Payment (Day 5-15)"]
    
    Step5 --> PayCheck{"💵 Payment Status"}
    PayCheck -- "Paid on Time" --> Step6["🔄 Step 6: Cycle Complete. Await Next Month Reading."]
    PayCheck -- "Late / Unpaid" --> Overdue["⚠️ Apply Arrears & Penalty Schedule"]
    Overdue --> Step5
    
    Step6 --> Step3
    
    subgraph ExceptionHandling ["🛠️ Service Exception Tracking (Anytime)"]
        Issue["❓ Leakage, Low Pressure, or Billing Dispute Detected"] --> FileTicket["🎫 File Complaint Ticket (/consumer/complaints)"]
        FileTicket --> TechAssign["👷 Assign Field Technician for Maintenance"]
        TechAssign --> ResolveIssue["✅ Infrastructure Repaired & Service Restored"]
    end
    
    Step2 -.-> ExceptionHandling
    Step3 -.-> ExceptionHandling
    Step4 -.-> ExceptionHandling
```

---

## 6. DATA SYNCHRONIZATION FLOW

This technical flowchart details how offline field data is structured, cached, validated, and merged into the primary PostgreSQL database without merge conflicts.

```mermaid
flowchart TD
    AppOffline["📱 Meter Reader App in Remote Zone (Offline)"] --> Capture["📝 Capture Meter Reading + Dial Photo + GPS"]
    Capture --> LocalQueue["💾 Store in Device IndexedDB / LocalStorage Queue"]
    LocalQueue --> StatusPending["📌 Mark Record Status: OFFLINE_PENDING"]
    
    StatusPending --> CheckNet{"🌐 Internet Connection Restored?"}
    CheckNet -- "No" --> ContinueOffline["📴 Continue Recording Readings Locally"]
    ContinueOffline --> Capture
    
    CheckNet -- "Yes (WiFi / 4G)" --> ClickSync["⚡ Click 'Sync All Readings' Button"]
    ClickSync --> BuildPayload["📦 Construct JSON Batch Array Payload"]
    
    BuildPayload --> SendAPI["🚀 POST /api/meter-readings/sync"]
    SendAPI --> APIReceive["⚡ Laravel API Receives Batch Array"]
    
    APIReceive --> LoopArray["🔄 Loop Through Each Queued Reading"]
    LoopArray --> ValidateItem{"🔍 Validate Consumer ID & Dial Delta"}
    
    ValidateItem -- "Invalid / Duplicate" --> LogErr["⚠️ Log Validation Error for Item (Skip/Flag)"]
    ValidateItem -- "Valid" --> InsertDB["💾 Insert MeterReading (source: 'pos', is_synced: true)"]
    
    InsertDB --> UpdateCurrent["🔄 Update Meter Table current_reading"]
    LogErr & UpdateCurrent --> NextItem{"🔁 More Items in Array?"}
    
    NextItem -- "Yes" --> LoopArray
    NextItem -- "No" --> CommitTx["✅ Commit Database Transaction"]
    
    CommitTx --> ReturnResponse["📨 Return 200 OK: '{N} Synced Successfully'"]
    ReturnResponse --> ClearLocal["🧹 Clear Uploaded Records from Local Device Queue"]
    ClearLocal --> SyncDone(["🎉 Synchronization Complete"])
```

---

## 7. ROLE-BASED ACCESS CONTROL FLOW

SWMS enforces strict HTTP request guarding using Laravel middleware to verify Sanctum bearer tokens and role authorization matrices.

```mermaid
flowchart TD
    Request["🌐 HTTP Request to Protected Route (e.g., /api/bills/generate)"] --> HeaderCheck{"🔍 Authorization Bearer Token Present?"}
    
    HeaderCheck -- "No" --> Deny401["❌ HTTP 401 Unauthorized: Missing Token"]
    HeaderCheck -- "Yes" --> ValidateToken{"🛡️ Validate Sanctum Token in DB / Cache?"}
    
    ValidateToken -- "Expired / Revoked / Invalid" --> Deny401
    ValidateToken -- "Valid Token" --> ExtractUser["👤 Extract Authenticated User & Role"]
    
    ExtractUser --> CheckPermissions{"👔 Evaluate Role Against Route Permission Matrix"}
    
    CheckPermissions -- "Role Lacks Permission (e.g., Consumer calling Admin API)" --> Deny403["❌ HTTP 403 Forbidden: Access Denied"]
    CheckPermissions -- "Role Authorized (e.g., Admin calling Bill Generate)" --> ExecHandler["⚡ Execute Controller Action / Business Logic"]
    
    ExecHandler --> DBQuery["🗄️ Perform Database Read/Write Operations"]
    DBQuery --> Return200["✅ Return HTTP 200/201 JSON Response + Data"]
```

---

## 8. PAYMENT GATEWAY INTEGRATION FLOW

This sequence diagram illustrates the cryptographic handshake between SWMS, digital wallet gateways (Esewa, Khalti, Fonepay), and banking settlement servers.

```mermaid
sequenceDiagram
    autonumber
    actor Citizen as 🏡 Water Consumer
    participant UI as 💻 Consumer Portal / Checkout UI
    participant API as ⚡ SWMS Backend API
    participant Gateway as 💸 Payment Gateway (Esewa / Khalti / Fonepay)
    participant Bank as 🏦 Banking / Wallet Core Server
    participant DB as 🗄️ PostgreSQL Database

    Citizen->>UI: Select Unpaid Bill ($520.00) & Click "Pay Online"
    UI->>Citizen: Display Gateway Options (Esewa, Khalti, Fonepay)
    Citizen->>UI: Choose Gateway (e.g., Esewa) & Click "Proceed"
    
    UI->>API: POST /api/payments/process {bill_id: 104, gateway: 'esewa'}
    API->>DB: Check Bill Status == 'UNPAID'
    API->>DB: Create Payment Record (Status: PENDING, txn_id: 'TXN-88492')
    API-->>UI: Return Gateway Redirect URL + HMAC-SHA256 Signed Payload
    
    UI->>Gateway: Redirect Citizen Browser to Secure Gateway Portal
    Citizen->>Gateway: Enter Wallet ID / Bank Login & Confirm OTP
    Gateway->>Bank: Request Funds Authorization & Transfer
    
    alt ✅ Funds Authorized & Transferred
        Bank-->>Gateway: Settlement Success Confirmation
        Gateway-->>UI: Redirect to Callback URL (?q=su&oid=TXN-88492&amt=520&refId=REF009)
        UI->>API: POST /api/payments/callback (Verify Cryptographic Signature)
        API->>Gateway: Server-to-Server Verification API Call (GET /epay/transrec)
        Gateway-->>API: 200 OK: Transaction Verified & Authentic
        
        API->>DB: Update Bill (status: 'PAID', due_amount: 0, paid_at: now)
        API->>DB: Update Payment (status: 'COMPLETED', gateway_ref: 'REF009')
        API->>DB: Queue Instant PDF Receipt Generation
        
        API-->>UI: Return Success Confirmation + Receipt Download URL
        UI-->>Citizen: 🎉 "Payment Successful! Download Official PDF Receipt."
    else ❌ Insufficient Funds / OTP Failed / Cancelled
        Bank-->>Gateway: Transaction Declined
        Gateway-->>UI: Redirect to Callback URL (?q=fu&oid=TXN-88492)
        UI->>API: Notify Transaction Failure
        API->>DB: Update Payment (status: 'FAILED')
        UI-->>Citizen: ❌ "Payment Failed or Cancelled. Please Try Again."
    end
```

---

## Summary of All Workflows

| # | Workflow Domain | Entry Point Route | Primary Actors | Core Database Tables | Key Deliverable / Output |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **User Authentication** | `/api/auth/login` | Admins, Readers, Consumers | `users`, `personal_access_tokens` | Authenticated Sanctum Session |
| **2** | **Billing & Tariff Engine** | `/api/bills/generate` | Utility Staff, Consumers | `bills`, `tariffs`, `meters` | Automated Monthly Bill Records |
| **3** | **Field Meter Reading** | `/api/meter-readings` | Field Meter Readers | `meter_readings`, `meters` | Verified Dial Consumption Deltas |
| **4** | **Complaint Management** | `/api/complaints` | Citizens, Technicians, Staff | `complaints`, `employees` | SLA Ticket Tracking & Resolution |
| **5** | **Consumer Lifecycle** | `/api/auth/register` | Utility Authority, Citizens | `consumers`, `connections` | Continuous Service & Settlement |
| **6** | **Offline Data Sync** | `/api/meter-readings/sync`| Field Readers, System API | `meter_readings` (batch) | Synchronized Field Operations |
| **7** | **Role Access Control** | Global API Middleware | Sanctum Guard, All Users | `roles`, `permissions` | Granular Security & Route Guarding |
| **8** | **Payment Gateway** | `/api/payments/process`| Consumers, Gateways, Bank | `payments`, `bills` | Cryptographic Proof of Settlement |

---
<div align="center">
  <p>Engineered for High-Reliability Utility Operations & Geospatial Water Management.</p>
  <p>© 2026 Smart Water Management System (SWMS). All Rights Reserved.</p>
</div>
