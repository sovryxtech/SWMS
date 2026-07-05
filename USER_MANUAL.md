# SWMS — Smart Water Management System
## User Manual

> **Version:** 1.0 &nbsp;|&nbsp; **Audience:** Administrators, Staff, Meter Readers, and Consumers

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [User Roles](#2-user-roles)
3. [Getting Started — Login & Navigation](#3-getting-started)
4. [Admin Portal](#4-admin-portal)
   - 4.1 [Dashboard](#41-dashboard)
   - 4.2 [Consumers](#42-consumers)
   - 4.3 [Meter Reading](#43-meter-reading)
   - 4.4 [Billing](#44-billing)
   - 4.5 [Payments](#45-payments)
   - 4.6 [Complaints](#46-complaints)
   - 4.7 [Inventory](#47-inventory)
   - 4.8 [GIS Network](#48-gis-network)
   - 4.9 [Reports & Analytics](#49-reports--analytics)
   - 4.10 [Employee Management](#410-employee-management)
   - 4.11 [User Management](#411-user-management)
   - 4.12 [Settings & Configuration](#412-settings--configuration)
5. [Consumer Portal](#5-consumer-portal)
6. [Meter Reader Portal](#6-meter-reader-portal)
7. [Public Website (Landing Page)](#7-public-website)
8. [Frequently Asked Questions](#8-frequently-asked-questions)
9. [SaaS Deployment & Office Setup Guide](#9-saas-deployment--office-setup-guide)
   - 9.1 [System Requirements](#91-system-requirements)
   - 9.2 [Architecture Overview](#92-architecture-overview)
   - 9.3 [Server Setup (Production)](#93-server-setup-production)
   - 9.4 [Backend Installation](#94-backend-installation)
   - 9.5 [Frontend Build & Deployment](#95-frontend-build--deployment)
   - 9.6 [Web Server Configuration (Nginx)](#96-web-server-configuration-nginx)
   - 9.7 [First-Run Configuration](#97-first-run-configuration)
   - 9.8 [Creating the First Admin Account](#98-creating-the-first-admin-account)
   - 9.9 [Organization Onboarding Checklist](#99-organization-onboarding-checklist)
   - 9.10 [Email (SMTP) Setup](#910-email-smtp-setup)
   - 9.11 [File Storage & Uploads](#911-file-storage--uploads)
   - 9.12 [Going Live Checklist](#912-going-live-checklist)
   - 9.13 [Maintenance & Backups](#913-maintenance--backups)
   - 9.14 [Troubleshooting Common Issues](#914-troubleshooting-common-issues)

---

## 1. System Overview

The **Smart Water Management System (SWMS)** is an integrated digital platform that manages every aspect of a water supply utility — from consumer registration and meter reading to bill generation, payment collection, complaint tracking, inventory, and GIS mapping.

```
┌─────────────────────────────────────────────────────────────────┐
│                         SWMS Platform                           │
│                                                                 │
│  ┌─────────────┐   ┌──────────────────┐   ┌─────────────────┐  │
│  │   Public    │   │   Admin Portal   │   │  Consumer Portal│  │
│  │  Website    │   │  (Staff & Admins)│   │   (Citizens)    │  │
│  └─────────────┘   └──────────────────┘   └─────────────────┘  │
│                             │                                   │
│                   ┌─────────────────────┐                       │
│                   │ Meter Reader Portal │                       │
│                   │   (Field Staff)     │                       │
│                   └─────────────────────┘                       │
└─────────────────────────────────────────────────────────────────┘
```

**Key capabilities:**
- Consumer registration & connection management
- Digital meter reading with photo capture
- Automated bill generation and history
- Online & offline payment recording
- Complaint registration and tracking
- Inventory / stock management
- GIS pipeline & network mapping
- Analytics and custom reports
- Bilingual interface (English / नेपाली)

---

## 2. User Roles

| Role | Portal | What they can do |
|------|--------|-----------------|
| **Super Admin** | Admin Portal | Full access to all modules, settings, and user management |
| **Admin** | Admin Portal | Manage consumers, billing, payments, complaints, inventory, reports |
| **Staff / Operator** | Admin Portal | Day-to-day operations — readings, payments, complaints |
| **Meter Reader** | Meter Reader Portal | Take meter readings, collect payments, register complaints in the field |
| **Consumer** | Consumer Portal | View bills, make payments, track complaints, manage profile |

---

## 3. Getting Started

### 3.1 Login Pages

There are **three separate login pages** depending on your role:

```
Admin / Staff  →  /admin/login
Consumer       →  /consumer/login
Meter Reader   →  /meter-reader/login
```

You can also reach the Consumer Portal login from the public website by clicking the red **Login** button in the navigation bar.

### 3.2 Forgot Password

1. On the admin login page, click **Forgot Password**.
2. Enter your registered email address.
3. Check your inbox for a reset link and follow the instructions.

### 3.3 Language Toggle

The system supports **English** and **नेपाली**. Click the language toggle (top-right on the public site, or inside the portal header) to switch at any time.

### 3.4 Admin Portal Navigation

```
┌──────────────────────────────────────────────┐
│  SWMS Logo                          [X close]│
│──────────────────────────────────────────────│
│  ● Dashboard                                 │
│                                              │
│  MENU                                        │
│  ○ Consumers          ○ Billing              │
│  ○ Meter Reading      ○ Payments             │
│  ○ Complaints         ○ Inventory            │
│  ○ GIS Network                               │
│  ○ Reports & Analytics  ▾  (expandable)      │
│                                              │
│  MANAGEMENT                                  │
│  ○ Employees          ○ Users                │
│  ○ Account            ▾  (expandable)        │
│                                              │
│  QUICK LINKS                                 │
│  ○ Citizen Portal ↗   ○ Help & Support       │
│──────────────────────────────────────────────│
│               [ Sign Out ]                   │
└──────────────────────────────────────────────┘
```

Click any menu item to navigate. On mobile, tap the hamburger icon (☰) in the top bar to open the sidebar.

---

## 4. Admin Portal

### 4.1 Dashboard

The Dashboard is the home screen after login. It gives a real-time overview of the entire system.

```
┌─────────────────────────────────────────────────────────────────┐
│  Dashboard                           [ This Month ▾ ] [Date]   │
│─────────────────────────────────────────────────────────────────│
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────┐ │
│  │Consumers │ │   New    │ │ Revenue  │ │Outstanding│ │Pend. │ │
│  │  1,240   │ │    12    │ │ Rs 84,000│ │ Rs 12,000 │ │  5   │ │
│  │  active  │ │this prd  │ │collected │ │needs actio│ │complt│ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────┘ │
│─────────────────────────────────────────────────────────────────│
│  Revenue Chart  │  Collection Efficiency  │  Notifications     │
│  (bar chart)    │  (donut chart)          │  (latest 5)        │
│─────────────────────────────────────────────────────────────────│
│  Payment Verification │ New Consumers  │  Quick Actions        │
│  (pending list)       │ (pending verif)│  [Add Consumer] ...   │
└─────────────────────────────────────────────────────────────────┘
```

**Stat Cards** (top row):
| Card | What it shows |
|------|--------------|
| Registered Consumers | Total active connections |
| New Consumers | New registrations in the selected period |
| Revenue Collection | Total amount collected |
| Outstanding Bills | Total unpaid amount |
| Pending Complaints | Open complaint tickets |
| Meter Readings | Readings recorded in the period |

**Period Filter** — Use the dropdown (top-right) to change the time range:
`This Month`, `Last Month`, `Last 3 Months`, `Last 6 Months`, `This Year`, `All Time`

**Quick Actions** — Eight one-click shortcuts at the bottom-right:
- Add Consumer, Generate Bill, Record Reading, Receive Payment
- New Complaint, Stock In, Stock Out, View Reports

---

### 4.2 Consumers

Manage all registered water consumers.

#### Consumer List

Go to **Consumers** in the sidebar. The list shows:
- Consumer code, full name, address, connection type, connection status
- Search bar (top) — search by name, code, or phone
- Filter options — by ward, connection type, status

#### Add a New Consumer

1. Click **Add Consumer** (or use the Quick Action on the dashboard).
2. Fill in the form:
   - Personal details: Name, phone, email, national ID
   - Address: Province → District → Municipality → Ward
   - Connection details: Connection type, pipe size, meter number
3. Click **Save**.

> **Tip:** A Consumer Code is auto-generated. Note it down — consumers need it to register on the Consumer Portal.

#### Consumer Verification

New self-registered consumers (from the Consumer Portal) appear under **Consumer Verification** with a *Pending* status.

1. Open the consumer record.
2. Review the submitted details and photo ID.
3. Click **Verify** to approve or **Reject** to decline.

#### Consumer Details

Click a consumer's name to open their full profile:
- Personal and connection info
- Bill history
- Payment history
- Complaint history
- Assigned meter details

#### Connection Flow Diagram

```
Consumer applies (Portal) → Admin Verification → Connection Approved
          ↓                                              ↓
  Status: Pending                              Status: Active
                                                       ↓
                                           Meter installed & reading begins
```

---

### 4.3 Meter Reading

Manage meters installed at consumer premises and record monthly readings.

#### Meters List

Go to **Meter Reading** in the sidebar. The page lists all installed meters with:
- Meter number, consumer name/code, installation date, last reading, status

#### Add a New Meter

1. Click **Add Meter**.
2. Select the consumer from the dropdown.
3. Enter meter serial number, installation date, and initial reading.
4. Save.

#### Record a Reading

1. Find the meter in the list and click it to open the **Meter Detail** page.
2. Click **Edit / Update Reading**.
3. Enter the current reading and upload a meter photo (optional but recommended).
4. Save.

#### Meter Reading Workflow

```
Monthly Cycle:
  ┌────────────────────────────────────────────────────────┐
  │ 1. Field staff reads meter                             │
  │ 2. Reading entered (Admin Portal or Meter Reader App)  │
  │ 3. System calculates units consumed                    │
  │    (Current Reading − Previous Reading = Units)        │
  │ 4. Bill generated based on tariff slab                 │
  └────────────────────────────────────────────────────────┘
```

#### Editing / Deleting a Meter

Open the meter, click **Edit** to correct details or **Delete** to remove it. Deleting a meter is a permanent action — confirm when prompted.

---

### 4.4 Billing

Generate, view, and manage water bills for consumers.

#### Bills List

Go to **Billing** in the sidebar. The list shows all generated bills with:
- Bill number, consumer name/code, billing period, amount, due date, status
- Filter by status: All / Paid / Unpaid / Overdue

#### Generate a Bill

1. Click **Generate Bill** (sidebar link or Quick Action).
2. Select the billing period (month/year) and the consumer(s).
3. The system calculates the amount based on:
   - Units consumed × applicable tariff slab
   - Any previous arrears
   - Service charges (if configured)
4. Preview the bill and click **Generate**.

#### Bulk Bill Generation

To generate bills for all consumers at once:
1. Go to **Generate Bill**.
2. Select the billing period.
3. Leave the consumer selection as "All".
4. Click **Generate** — the system processes each consumer.

#### View / Print a Bill

Click any bill in the list to open the Bill View. From here you can:
- **Print** the bill (browser print dialog opens)
- **Download** as PDF

#### Bill Status Flow

```
Generated → Unpaid → [Payment received] → Paid
                   → [Due date passes]  → Overdue
```

---

### 4.5 Payments

Record, verify, and track all payment transactions.

#### Payments List

Go to **Payments** in the sidebar. You will see:
- All payments with amount, consumer, method, date, and status
- Filter by status: All / Pending / Verified / Rejected

#### Record a Payment (Counter Collection)

When a consumer pays at the office:

1. Click **Record Payment** (sidebar or Quick Action).
2. Search for the consumer by name or code.
3. Select the bill(s) to pay. You can pay a single bill or all outstanding bills.
4. Enter:
   - Amount paid
   - Payment method: Cash / Cheque / Online Transfer
   - Reference number (if applicable)
   - Remarks (optional)
5. Click **Record**.

#### Collect Payment (from Consumer Details)

1. Open the consumer's profile.
2. Click **Collect Payment**.
3. Follow the same steps as above.

#### Verify Online Payments

When consumers pay via the Consumer Portal (eSewa, Khalti, etc.), the payment initially shows as **Pending**.

1. Go to **Payments** → filter by **Pending**.
2. Open the payment record and check the transaction reference.
3. Click **Verify** to confirm or **Reject** if the payment is invalid.

#### Payment History

Go to **Payments → Payment History** for a full chronological record of all transactions.

#### Payment Flow Diagram

```
Consumer Portal / Counter
        ↓
  Payment Recorded
        ↓
  Status: Pending (online) / Verified (cash at counter)
        ↓
  Admin Verification (for online)
        ↓
  Status: Verified → Bill marked as Paid
```

---

### 4.6 Complaints

Manage consumer complaints and service requests.

#### Complaints List

Go to **Complaints** in the sidebar. The list shows:
- Ticket number, consumer, type, description, status, assigned to, date

#### Register a New Complaint

1. Click **Add Complaint** (or the Quick Action on the dashboard).
2. Fill in:
   - Consumer name / code
   - Complaint type (Leakage, No Water, Billing Issue, etc.)
   - Description
   - Priority: Low / Medium / High / Urgent
3. Optionally assign the complaint to a staff member or meter reader.
4. Click **Submit**.

#### Update / Resolve a Complaint

1. Click on any complaint in the list.
2. Add a **resolution note** in the remarks field.
3. Change the **Status**:
   - `Open` → `In Progress` → `Resolved` → `Closed`
4. Save.

#### Complaint Status Flow

```
Registered (Open)
      ↓
  Assigned to staff
      ↓
  In Progress (field visit / investigation)
      ↓
  Resolved (issue fixed, note added)
      ↓
  Closed (consumer confirmed or auto-closed)
```

> **Note:** Consumers can track their complaint status from the Consumer Portal in real time.

---

### 4.7 Inventory

Track stock of pipes, fittings, chemicals, equipment, and other materials.

#### Stock Register

Go to **Inventory** in the sidebar to see the current stock of all items with:
- Item name, category, unit, current quantity, reorder level, location

#### Stock In (Receiving Material)

1. Click **Stock In**.
2. Select or add the item.
3. Enter quantity received, supplier, unit cost, and purchase date.
4. Save — stock quantity increases automatically.

#### Stock Out (Issuing Material)

1. Click **Stock Out**.
2. Select the item and enter the quantity issued.
3. Add the purpose/project and the staff receiving it.
4. Save — stock quantity decreases automatically.

#### Transaction History

Go to **Inventory → Transaction History** to see a full log of every stock-in and stock-out movement with dates and responsible staff.

> **Low Stock Alert:** The system automatically sends an email alert to admins when any item falls below its configured reorder level.

---

### 4.8 GIS Network

View and manage the water supply network on an interactive map.

#### Opening the Map

Go to **GIS Network** in the sidebar. The map loads with layers for:
- Pipelines (main lines, distribution lines)
- Consumer connection points
- Valves, pumps, and reservoirs
- Ward boundaries

#### Map Controls

```
┌──────────────────────────────────────────────┐
│  [+] Zoom In   [-] Zoom Out                  │
│  [⌖] My Location                             │
│  Layers panel (toggle individual layers)     │
│  Search (find a consumer or feature by name) │
└──────────────────────────────────────────────┘
```

#### Viewing a Feature

Click any point or line on the map to open an info popup showing:
- Feature type, ID, attributes
- Linked consumer (if applicable)

#### GIS Map (Full Screen)

Go to **GIS → GIS Map** for a full-screen view with advanced layer controls.

---

### 4.9 Reports & Analytics

Generate and export detailed reports for decision-making and audits.

#### Reports Dashboard

Go to **Reports & Analytics** in the sidebar. The dashboard shows:
- Pre-built report categories: Revenue, Consumers, Billing, Payments, Complaints, Inventory, Meter Readings

#### Generating a Report

1. Click on a report category (e.g., **Revenue**).
2. Set filters:
   - Date range (from / to)
   - Ward, consumer group, payment method, or other available filters
3. Click **Generate Report**.
4. View the results in a table. Click **Export** to download as Excel or PDF.

#### Report History

Go to **Reports → Report History** to see all previously generated reports and download them again without regenerating.

---

### 4.10 Employee Management

Manage staff records.

#### Employees List

Go to **Employees** in the sidebar. The list shows:
- Employee name, designation, department, contact, join date, status

#### Add an Employee

1. Click **Add New** (top-right).
2. Fill in personal details, contact information, and job details.
3. Upload a profile photo (optional).
4. Save.

#### View / Edit / Delete

- Click an employee's name to **View** their full profile.
- Click **Edit** to update information.
- Click **Delete** to permanently remove the record (confirm when prompted).

---

### 4.11 User Management

Control who can log in to the Admin Portal and what they can do.

#### Users List

Go to **Management → Users**. The list shows all portal user accounts with their role and status.

#### Create a New User

1. Click **Add New**.
2. Enter name, email, and assign a **Role** (Admin, Staff, Meter Reader, etc.).
3. An email is sent to the user with a link to set their password.

#### Roles & Permissions

Go to **Roles & Permissions** to view the permissions assigned to each role. Permissions control access to individual modules and actions.

---

### 4.12 Settings & Configuration

#### Profile Settings

Go to **Account → Profile** to update your own name, email, phone, and password.

#### Billing Configuration

Go to **Account → Billing Configuration** to set up:
- Tariff slabs (units and rates per slab)
- Fixed service charges
- Penalty / late fee rates
- Billing cycle (monthly, bi-monthly, etc.)

#### Organization & Website Management

Go to **Account → Organization & Website Management** to manage:
- Organization name, logo, tagline, contact info
- Public website content (hero banner, notices, downloads, water schedule, payment providers)
- SEO settings (page title, meta description)

---

---

## 5. Consumer Portal

The Consumer Portal lets registered consumers manage their account from any device — phone, tablet, or desktop.

### 5.1 Access

Go to `/consumer/login` or click **Login** on the public website.

### 5.2 Register as a New Consumer

If you do not yet have an account:

1. Click **Register** on the login page.
2. Choose your path:
   - **Already Registered** — you have a consumer code issued by the utility office.
   - **New Connection** — you are applying for a new water connection.
3. Fill in the registration form with your personal details, address, and ID proof.
4. Submit and wait for admin verification (you will receive an email when approved).

#### Registration Flow

```
Visit /consumer/register
          ↓
   ┌──────────────────────────────┐
   │ Already have consumer code? │
   └──────────────────────────────┘
      Yes ↓                No ↓
  Link existing        Apply for new
  account              connection
          ↓                  ↓
    Set password       Admin reviews
          ↓                  ↓
      Portal Access     Approval Email
                             ↓
                        Portal Access
```

### 5.3 Consumer Dashboard

After login, the dashboard shows:
- Your connection status
- Latest bill amount and due date
- Recent payment history
- Active complaints

### 5.4 Bills

Go to **Bills** to see all your bills:
- Bill period, amount, due date, status (Paid / Unpaid / Overdue)
- Click any bill to view full details
- **Print** or **Download** a specific bill

### 5.5 Payments

Go to **Payments** to view your payment history with dates, amounts, and methods.

To pay a bill online:
1. Go to **Bills** and click the bill you want to pay.
2. Click **Pay Now**.
3. Select your preferred payment gateway (eSewa, Khalti, etc.).
4. Complete the payment on the gateway's page.
5. You are redirected back and the payment status updates to **Verified** after admin confirmation.

### 5.6 Complaints

Go to **Complaints** to:
- **Register a new complaint** — describe the issue and submit
- **Track existing complaints** — see status updates in real time

### 5.7 Connection

Go to **Connection** to view your connection details:
- Connection type, pipe size, meter number, installation date

### 5.8 Profile & Settings

- **Profile** — view your registered details
- **Edit Profile** — update phone number, email, address, and profile photo
- **Settings** — change password and notification preferences
- **Notifications** — view system notifications (new bill, payment confirmed, complaint resolved)

---

---

## 6. Meter Reader Portal

A mobile-first portal designed for field staff who read meters and collect payments door-to-door.

### 6.1 Access

Go to `/meter-reader/login` and log in with credentials provided by the admin.

### 6.2 Bottom Navigation

The Meter Reader Portal uses a mobile bottom tab bar:

```
┌──────────────────────────────────────────────────────────┐
│                   (Page Content)                         │
│                                                          │
├──────────┬───────────┬──────────┬───────────┬───────────┤
│  Home    │  Reading  │ Payments │ Complaints│   More    │
└──────────┴───────────┴──────────┴───────────┴───────────┘
```

### 6.3 Home (Field Dashboard)

The home screen shows:
- Today's task summary (readings pending, payments pending)
- Quick action buttons: Take Reading, Search Consumer

### 6.4 Taking a Meter Reading

1. Tap **Reading** or **Take Reading**.
2. Search for the consumer by name, code, or scan a QR code.
3. Open the consumer record.
4. Enter the **current meter reading** (numbers from the meter dial).
5. Upload a **photo of the meter** (recommended for verification).
6. Tap **Save Reading**.

The system automatically calculates units consumed and pre-generates the bill.

#### Reading Workflow

```
Search Consumer → Open Consumer Profile → Enter Reading
       ↓
  Units Calculated (Current - Previous)
       ↓
  Bill Preview shown
       ↓
  Collect Payment (optional, on-the-spot)
       ↓
  Print/Share Receipt
```

### 6.5 Collecting Payment

After taking a reading, you can collect payment immediately:

1. On the bill screen, tap **Collect Payment**.
2. Enter the amount received and the payment method (Cash / Cheque / Mobile).
3. Tap **Confirm Payment**.
4. A receipt is generated — tap **Print** or **Share** (WhatsApp, etc.).

### 6.6 Payment History

Go to **Payments → Payment History** to review all payments you have collected.

### 6.7 Complaints

- **View** open complaints assigned to you.
- **Register a new complaint** on behalf of a consumer you visit.
- **Update** the status of assigned complaints.

### 6.8 Tasks

Go to **More → Tasks** to see the day's assigned tasks (e.g., specific consumers to visit for readings or maintenance).

### 6.9 Sync

Go to **More → Sync** if you have been working offline. Tap **Sync Now** to upload all offline readings and payments to the server.

### 6.10 History

Go to **More → History** to review all readings you have taken in the past.

### 6.11 Settings & Profile

Go to **More → Settings** to:
- View/edit your profile
- Change your password
- Switch language

---

---

## 7. Public Website

The public website (Landing Page) is visible to everyone — no login required.

### 7.1 Navigation Sections

| Section | What it shows |
|---------|--------------|
| **Home** | Hero banner, key statistics, call-to-action buttons |
| **Services** | Quick service links (Bill Inquiry, Online Payment, Complaint Registration, etc.) |
| **Notices** | Important notices published by the utility (Urgent, Information, General) |
| **Water Schedule** | Area-wise water supply schedule |
| **Payments** | Supported payment gateways (eSewa, Khalti, ConnectIPS, FonePay) |
| **Downloads** | Downloadable forms, reports, and circulars |
| **Contact** | Office phone, email, hours, and location map |

### 7.2 Quick Services

```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Bill Inquiry │ │Online Payment│ │  Complaints  │
└──────────────┘ └──────────────┘ └──────────────┘
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│Track Complnt │ │  Downloads   │ │Water Schedule│
└──────────────┘ └──────────────┘ └──────────────┘
```

Click any service card to be taken directly to the relevant section or login page.

### 7.3 Language

Use the language toggle (top bar) to switch between **English** and **नेपाली**.

### 7.4 Logging In from the Website

- Click the red **Login** button (top-right of navigation) to go to the Consumer Portal login.
- Admins should navigate directly to `/admin/login`.

---

## 8. Frequently Asked Questions

**Q: I forgot my password. What should I do?**
Go to the login page for your portal and click **Forgot Password**. Enter your email and follow the reset link sent to your inbox.

---

**Q: I registered on the Consumer Portal but cannot log in.**
Your registration needs to be verified by the admin first. You will receive an email notification once your account is approved.

---

**Q: How do I pay my water bill online?**
1. Log in to the Consumer Portal (`/consumer/login`).
2. Go to **Bills**.
3. Click the bill you want to pay, then click **Pay Now**.
4. Choose a payment gateway and complete the payment.

---

**Q: My bill amount looks wrong. What do I do?**
File a complaint through the Consumer Portal (Complaints → New Complaint) or visit the utility office. Mention your consumer code and the bill number.

---

**Q: The meter reader has already visited but I cannot see my new bill.**
Bills are generated after the reading is submitted and processed by the admin. Allow up to 24 hours. If the bill is still not visible, contact the office.

---

**Q: How do I check if my online payment went through?**
Go to **Consumer Portal → Payments**. If the status shows **Pending**, it is still being verified by the admin (usually within 24 hours). If it shows **Verified**, the payment is confirmed.

---

**Q: How do I register a complaint as a meter reader?**
In the Meter Reader Portal, tap **Complaints** in the bottom nav, then tap **Register Complaint**. Fill in the consumer details and describe the issue.

---

**Q: How do I change the billing tariff rates?**
Go to **Admin Portal → Account → Billing Configuration**. Update the tariff slabs and save. The new rates will apply to bills generated from the next billing cycle onward.

---

**Q: Can I download a report of all payments for the current month?**
Yes. Go to **Reports & Analytics**, select the **Payments** category, set the date range, and click **Generate Report**. Then click **Export** to download as Excel or PDF.

---

*For further assistance, contact your system administrator or visit the Help & Support section in the Admin Portal sidebar.*

---

> © SWMS — Smart Water Management System | Powered by Soveryx Tech Pvt. Ltd.

---

## 9. SaaS Deployment & Office Setup Guide

This section is for **system administrators and IT staff** deploying SWMS for a water utility office. It covers everything from bare-metal server provisioning to handing the system over to office staff for day-one use.

---

### 9.1 System Requirements

#### Server (Minimum — single office, up to 5,000 consumers)

| Resource | Minimum | Recommended |
|----------|---------|-------------|
| CPU | 2 vCPU | 4 vCPU |
| RAM | 2 GB | 4 GB |
| Disk | 20 GB SSD | 50 GB SSD |
| OS | Ubuntu 22.04 LTS | Ubuntu 22.04 LTS |
| Public IP | Required | Required |
| Domain name | Required | Required (with SSL) |

#### Software Prerequisites

| Software | Version |
|----------|---------|
| PHP | 8.2 or higher |
| Composer | 2.x |
| Node.js | 18 LTS or higher |
| npm | 9+ |
| MySQL / MariaDB | 8.0+ (or PostgreSQL 15+) |
| Nginx | 1.18+ |
| Git | 2.x |
| Certbot (SSL) | Latest |

> **SQLite** can be used for small offices or pilots, but MySQL/MariaDB is strongly recommended for production.

---

### 9.2 Architecture Overview

```
                     Internet
                        │
              ┌─────────▼──────────┐
              │    Nginx (HTTPS)   │  Port 443 / 80
              │  SSL via Certbot   │
              └─────────┬──────────┘
                        │
          ┌─────────────┴──────────────┐
          │                            │
┌─────────▼──────────┐    ┌────────────▼────────────┐
│  React Frontend    │    │   Laravel API Backend   │
│  (static files)    │    │   PHP-FPM  Port 8000    │
│  /var/www/swms/    │    │  /var/www/swms/backend/ │
│  frontend/dist/    │    └────────────┬────────────┘
└────────────────────┘                 │
                            ┌──────────┴──────────┐
                            │    MySQL Database    │
                            │   swms_production   │
                            └─────────────────────┘
                                        │
                            ┌──────────┴──────────┐
                            │  File Storage       │
                            │  /storage/app/public│
                            │  (uploads, PDFs)    │
                            └─────────────────────┘
```

**How requests flow:**
- All HTTP/HTTPS traffic hits Nginx.
- Requests to `/api/*` and `/storage/*` are proxied to the Laravel backend (PHP-FPM).
- All other requests serve the compiled React `index.html` (single-page app).

---

### 9.3 Server Setup (Production)

#### Step 1 — Update the server

```bash
sudo apt update && sudo apt upgrade -y
```

#### Step 2 — Install PHP 8.2 and required extensions

```bash
sudo apt install -y software-properties-common
sudo add-apt-repository ppa:ondrej/php -y
sudo apt update
sudo apt install -y php8.2 php8.2-fpm php8.2-cli php8.2-mbstring \
  php8.2-xml php8.2-curl php8.2-zip php8.2-bcmath \
  php8.2-mysql php8.2-sqlite3 php8.2-intl unzip curl git
```

#### Step 3 — Install Composer

```bash
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer
composer --version
```

#### Step 4 — Install Node.js 18 LTS

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node --version && npm --version
```

#### Step 5 — Install MySQL

```bash
sudo apt install -y mysql-server
sudo mysql_secure_installation
```

Create the SWMS database and user:

```sql
sudo mysql -u root -p

CREATE DATABASE swms_production CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'swms_user'@'localhost' IDENTIFIED BY 'StrongPassword123!';
GRANT ALL PRIVILEGES ON swms_production.* TO 'swms_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Step 6 — Install Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

---

### 9.4 Backend Installation

#### Step 1 — Clone the repository

```bash
sudo mkdir -p /var/www/swms
sudo chown $USER:$USER /var/www/swms
cd /var/www/swms
git clone https://github.com/your-org/swms.git .
# OR copy your project files here via SFTP / SCP
```

#### Step 2 — Install PHP dependencies

```bash
cd /var/www/swms/backend
composer install --no-dev --optimize-autoloader
```

#### Step 3 — Create and configure the environment file

```bash
cp .env.example .env
nano .env
```

Edit these key values:

```dotenv
APP_NAME="Smart Water Management System"
APP_ENV=production
APP_KEY=                          # will be generated in next step
APP_DEBUG=false
APP_URL=https://swms.yourdomain.np

APP_FRONTEND_URL=https://swms.yourdomain.np

# ── Database ──────────────────────────────
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=swms_production
DB_USERNAME=swms_user
DB_PASSWORD=StrongPassword123!

# ── Sessions / Cache / Queue ───────────────
SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database

# ── Mail (SMTP) ────────────────────────────
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-office-email@gmail.com
MAIL_PASSWORD="your-gmail-app-password"
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="your-office-email@gmail.com"
MAIL_FROM_NAME="SWMS Water Utility"
```

#### Step 4 — Generate the application key

```bash
php artisan key:generate
```

#### Step 5 — Run database migrations

```bash
php artisan migrate --force
```

#### Step 6 — Seed initial data

```bash
# Seeds org settings, tariffs, demo users, location data
php artisan db:seed --force
```

This creates the default **Super Admin** account:

| Field | Value |
|-------|-------|
| Email | `admin@swms.gov.np` |
| Password | `password` |
| Role | Super Admin |

> **Important:** Change this password immediately after first login.

#### Step 7 — Link public storage

```bash
php artisan storage:link
```

#### Step 8 — Set correct file permissions

```bash
sudo chown -R www-data:www-data /var/www/swms/backend/storage
sudo chown -R www-data:www-data /var/www/swms/backend/bootstrap/cache
sudo chmod -R 775 /var/www/swms/backend/storage
sudo chmod -R 775 /var/www/swms/backend/bootstrap/cache
```

#### Step 9 — Optimize for production

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache
```

---

### 9.5 Frontend Build & Deployment

#### Step 1 — Install Node dependencies

```bash
cd /var/www/swms/frontend
npm install
```

#### Step 2 — Set the API base URL

The frontend proxies `/api` and `/storage` to the backend. For production the Nginx config handles this, so **no separate `.env` file is needed** for the frontend — the proxy rule in the Nginx config below does the job.

If you need to override, create `frontend/.env.production`:

```dotenv
VITE_API_BASE_URL=https://swms.yourdomain.np
```

#### Step 3 — Build the production bundle

```bash
npm run build
# Output goes to: /var/www/swms/frontend/dist/
```

The `dist/` folder contains fully static files (HTML, CSS, JS) that Nginx will serve directly.

---

### 9.6 Web Server Configuration (Nginx)

Create the Nginx site config:

```bash
sudo nano /etc/nginx/sites-available/swms
```

Paste the following (replace `swms.yourdomain.np` with your actual domain):

```nginx
server {
    listen 80;
    server_name swms.yourdomain.np;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name swms.yourdomain.np;

    # SSL (Certbot fills these in automatically)
    ssl_certificate     /etc/letsencrypt/live/swms.yourdomain.np/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/swms.yourdomain.np/privkey.pem;

    # ── React Frontend (static files) ────────────
    root /var/www/swms/frontend/dist;
    index index.html;

    # ── Laravel API ───────────────────────────────
    location /api/ {
        proxy_pass         http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
    }

    # ── Laravel Storage (uploaded files) ─────────
    location /storage/ {
        proxy_pass         http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header   Host $host;
    }

    # ── SPA fallback (React Router) ───────────────
    location / {
        try_files $uri $uri/ /index.html;
    }

    # ── Security headers ──────────────────────────
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header Referrer-Policy "strict-origin-when-cross-origin";

    client_max_body_size 20M;
}
```

Enable and test:

```bash
sudo ln -s /etc/nginx/sites-available/swms /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Install SSL with Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d swms.yourdomain.np
```

Certbot automatically updates the Nginx config with the certificate paths and sets up auto-renewal.

---

### 9.7 First-Run Configuration

#### Start the Laravel backend as a service

Create a systemd service so the backend starts automatically on reboot:

```bash
sudo nano /etc/systemd/system/swms-backend.service
```

```ini
[Unit]
Description=SWMS Laravel Backend
After=network.target mysql.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/swms/backend
ExecStart=/usr/bin/php artisan serve --host=127.0.0.1 --port=8000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable swms-backend
sudo systemctl start swms-backend
sudo systemctl status swms-backend
```

#### Start the Queue Worker (for emails and async jobs)

```bash
sudo nano /etc/systemd/system/swms-queue.service
```

```ini
[Unit]
Description=SWMS Laravel Queue Worker
After=network.target mysql.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/var/www/swms/backend
ExecStart=/usr/bin/php artisan queue:listen --tries=3 --timeout=90
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable swms-queue
sudo systemctl start swms-queue
```

#### Verify everything is running

```bash
sudo systemctl status swms-backend
sudo systemctl status swms-queue
sudo systemctl status nginx
```

---

### 9.8 Creating the First Admin Account

After deployment, access the system and change the default credentials immediately.

#### Default Seeded Accounts

| Role | Email | Default Password |
|------|-------|-----------------|
| Super Admin | `admin@swms.gov.np` | `password` |
| Meter Reader | `meterreader@swms.gov.np` | `password` |
| Consumer (demo) | `sital@demo.com` | `password` |

> ⚠️ **Change all default passwords before going live.**

#### How to change the Super Admin password

1. Open the browser and go to `https://swms.yourdomain.np/admin/login`
2. Log in with `admin@swms.gov.np` / `password`
3. Click **Account → Profile** in the sidebar
4. Click **Change Password**, enter a new strong password, and save

#### Create additional admin users

1. Go to **Management → Users**
2. Click **Add New**
3. Enter the new staff member's name, email, phone, and role
4. Save — a welcome email with a password setup link is sent automatically

#### Setup flow diagram

```
Deploy SWMS
     │
     ▼
Run migrations + seeder
     │
     ▼
Log in with admin@swms.gov.np / password
     │
     ▼
Change default password  ←── CRITICAL STEP
     │
     ▼
Configure Organization Details
(Account → Organization & Website Management)
     │
     ▼
Configure Billing Tariffs
(Account → Billing Configuration)
     │
     ▼
Add Wards & Location Data
(already seeded by LocationSeeder)
     │
     ▼
Create Staff User Accounts
(Management → Users)
     │
     ▼
Register first consumers
(Consumers → Add Consumer)
     │
     ▼
Install meters & take first readings
(Meter Reading → Add Meter)
     │
     ▼
System is live for daily operations
```

---

### 9.9 Organization Onboarding Checklist

After logging in as Super Admin, complete these steps **before** inviting any staff:

Go to **Account → Organization & Website Management**

#### 1. Organization Details

- [ ] Organization full name (e.g., *Kathmandu Water Supply Office*)
- [ ] Short name / abbreviation (e.g., *KWSO*)
- [ ] Tagline (e.g., *Clean Water, Healthy Life*)
- [ ] Office address
- [ ] Phone number(s)
- [ ] Email address
- [ ] Office hours
- [ ] Upload organization logo
- [ ] Set theme color (primary) and secondary color to match your branding

#### 2. Billing Configuration

Go to **Account → Billing Configuration**

- [ ] Configure domestic tariff slabs (units and rate per slab)
- [ ] Configure commercial / industrial / institutional tariff rates
- [ ] Set service charge amount
- [ ] Set minimum charge and minimum units
- [ ] Set penalty rate (% per month after due date)
- [ ] Set grace period (days after due date before penalty applies)
- [ ] Set billing cycle (monthly or bi-monthly)

**Default tariffs seeded by the system:**

| Connection Type | Min Charge | Rate/Unit | Service Charge |
|----------------|-----------|-----------|---------------|
| Domestic | Rs 200 | Rs 8 | Rs 50 |
| Commercial | Rs 500 | Rs 15 | Rs 100 |
| Institutional | Rs 1,000 | Rs 20 | Rs 200 |
| Industrial | Rs 2,000 | Rs 25 | Rs 300 |

Update these to match your utility's approved tariff schedule.

#### 3. Public Website Content

Go to **Account → Organization & Website Management → Homepage**

- [ ] Enable/disable hero section
- [ ] Upload hero banner image
- [ ] Set hero title and description
- [ ] Configure Quick Services links (Bill Inquiry, Online Payment, etc.)
- [ ] Add water supply schedules (by ward, day, and time)
- [ ] Enable payment gateways (eSewa, Khalti, ConnectIPS, FonePay)
- [ ] Add important notices
- [ ] Upload downloadable forms (New Connection Application, Tariff Rate Card, etc.)
- [ ] Set contact details, office location (lat/lng for map)

#### 4. Email Settings

Verify SMTP is working by going to a consumer's profile and checking if password-set emails are delivered. See Section 9.10 for details.

---

### 9.10 Email (SMTP) Setup

SWMS sends automated emails for:
- Password setup / reset links (new user accounts)
- Bill generation notifications
- Payment confirmation receipts
- Low stock alerts (inventory)
- Complaint status updates

#### Using Gmail (recommended for small offices)

1. Log in to your Gmail account
2. Go to **Google Account → Security → 2-Step Verification** (must be ON)
3. Go to **App Passwords** and create a new app password for "Mail"
4. Copy the 16-character app password

In `.env`:

```dotenv
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-office@gmail.com
MAIL_PASSWORD="xxxx xxxx xxxx xxxx"    # 16-char app password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="your-office@gmail.com"
MAIL_FROM_NAME="SWMS Water Utility"
```

After updating `.env`, clear the config cache:

```bash
cd /var/www/swms/backend
php artisan config:clear
php artisan config:cache
sudo systemctl restart swms-backend
```

#### Test the email configuration

```bash
php artisan tinker
Mail::raw('Test email from SWMS', fn($m) => $m->to('test@example.com')->subject('SWMS Test'));
```

---

### 9.11 File Storage & Uploads

SWMS stores uploaded files (consumer ID photos, meter reading photos, employee documents, organization logo, notice attachments) in the backend's `storage/app/public/` directory.

The `php artisan storage:link` command (run during installation) creates a symbolic link so that Nginx can serve these files at `/storage/...`.

#### Storage path summary

| Type | Storage Path |
|------|-------------|
| Consumer documents | `storage/app/public/consumers/` |
| Meter reading photos | `storage/app/public/readings/` |
| Employee documents | `storage/app/public/employees/` |
| Organization logo | `storage/app/public/organization/` |
| Notice attachments | `storage/app/public/notices/` |
| Generated PDFs | `storage/app/public/reports/` |

#### Backup these folders regularly (see Section 9.13).

---

### 9.12 Going Live Checklist

Run through this list before announcing the system to staff and consumers:

#### Security
- [ ] `APP_DEBUG=false` in `.env`
- [ ] `APP_ENV=production` in `.env`
- [ ] Default admin password changed
- [ ] All demo/test consumer accounts removed or password-changed
- [ ] SSL certificate installed and auto-renewing (`certbot renew --dry-run`)
- [ ] Firewall configured (only ports 80, 443, and 22 open)

```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

#### Application
- [ ] Organization name, logo, and contact info configured
- [ ] Billing tariffs configured and verified
- [ ] Water supply schedules added
- [ ] At least one admin and one meter reader account created
- [ ] Email delivery tested
- [ ] Storage link created (`php artisan storage:link`)
- [ ] Frontend built and deployed (`npm run build`)

#### Services
- [ ] `swms-backend` systemd service running
- [ ] `swms-queue` systemd service running
- [ ] Nginx running with HTTPS
- [ ] MySQL running

```bash
sudo systemctl status swms-backend swms-queue nginx mysql
```

#### Performance (optional but recommended)
- [ ] PHP OPcache enabled in `/etc/php/8.2/fpm/php.ini`
- [ ] Laravel caches warmed (`config:cache`, `route:cache`, `view:cache`)
- [ ] Cron job set up for scheduled tasks (Section 9.13)

---

### 9.13 Maintenance & Backups

#### Laravel Scheduler (Cron)

Add the Laravel scheduler to the system cron so scheduled tasks (report generation, scheduled notifications, etc.) run automatically:

```bash
sudo crontab -u www-data -e
```

Add this line:

```cron
* * * * * cd /var/www/swms/backend && php artisan schedule:run >> /dev/null 2>&1
```

#### Database Backup

Set up a daily automated backup:

```bash
sudo nano /etc/cron.d/swms-backup
```

```cron
0 2 * * * www-data mysqldump -u swms_user -pStrongPassword123! swms_production \
  | gzip > /backups/swms_db_$(date +\%Y-\%m-\%d).sql.gz
```

Create the backup directory:

```bash
sudo mkdir -p /backups
sudo chown www-data:www-data /backups
```

#### Keep only the last 30 days of backups

```bash
# Add to the same cron file
0 3 * * * find /backups -name "*.sql.gz" -mtime +30 -delete
```

#### File Storage Backup

Back up uploaded files:

```bash
# Daily rsync to a backup location
0 2 * * * rsync -az /var/www/swms/backend/storage/app/public/ /backups/storage/
```

#### Updating the Application

```bash
cd /var/www/swms
git pull

# Backend
cd backend
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
sudo systemctl restart swms-backend

# Frontend
cd ../frontend
npm install
npm run build
sudo systemctl reload nginx
```

---

### 9.14 Troubleshooting Common Issues

#### 500 Internal Server Error on API

```bash
# Check the Laravel log
tail -100 /var/www/swms/backend/storage/logs/laravel.log

# Fix common storage permission issue
sudo chown -R www-data:www-data /var/www/swms/backend/storage
sudo chmod -R 775 /var/www/swms/backend/storage
```

#### Blank page / 404 on frontend routes

The React app is a single-page app — all routes must fall back to `index.html`. Verify the Nginx config has:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Then reload Nginx:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

#### "Unauthenticated" error after login

This is usually a CORS or `APP_URL` mismatch. Check:
- `APP_URL` in `.env` matches the exact domain (including `https://`)
- `APP_FRONTEND_URL` in `.env` matches the frontend URL
- After editing `.env`: `php artisan config:clear && php artisan config:cache`

#### Emails not being sent

1. Check the queue worker is running: `sudo systemctl status swms-queue`
2. Check for failed jobs: `php artisan queue:failed`
3. Test SMTP directly (see Section 9.10)
4. Check the Gmail App Password is still valid (they can expire)

#### Backend service not starting

```bash
sudo journalctl -u swms-backend -n 50 --no-pager
```

Common cause: PHP syntax error after an update. Run:

```bash
php artisan route:clear
php artisan config:clear
php artisan optimize:clear
```

#### Database connection refused

```bash
sudo systemctl status mysql
sudo systemctl restart mysql
# Verify credentials
mysql -u swms_user -p -e "USE swms_production; SHOW TABLES;"
```

---

### Quick Reference — Key Commands

| Task | Command |
|------|---------|
| Start all services | `sudo systemctl start swms-backend swms-queue nginx mysql` |
| Stop all services | `sudo systemctl stop swms-backend swms-queue` |
| View backend logs | `tail -f /var/www/swms/backend/storage/logs/laravel.log` |
| Run migrations | `cd /var/www/swms/backend && php artisan migrate` |
| Clear all caches | `php artisan optimize:clear` |
| Rebuild caches | `php artisan optimize` |
| Check failed jobs | `php artisan queue:failed` |
| Retry failed jobs | `php artisan queue:retry all` |
| Check routes | `php artisan route:list` |
| PHP-FPM restart | `sudo systemctl restart php8.2-fpm` |
| Nginx reload | `sudo systemctl reload nginx` |
| Renew SSL | `sudo certbot renew` |

---

*For technical support, contact: Soveryx Tech Pvt. Ltd. | [info@sovryxtech.com](mailto:info@sovryxtech.com)*

> © SWMS — Smart Water Management System | Powered by Soveryx Tech Pvt. Ltd.
