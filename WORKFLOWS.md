# SWMS System Workflows & Flowcharts

## 1. USER AUTHENTICATION WORKFLOW

```
                              ┌─────────────────┐
                              │ User Visits     │
                              │ Portal          │
                              └────────┬────────┘
                                       │
                    ┌──────────────────┼──────────────────┐
                    │                  │                  │
              ┌─────▼────────┐   ┌────▼────────┐   ┌─────▼────────┐
              │ Admin User   │   │ Consumer    │   │ Meter Reader │
              └──────┬───────┘   └────┬────────┘   └──────┬───────┘
                     │               │                    │
         ┌───────────▼────────┐ ┌────▼────────────┐ ┌────▼─────────┐
         │ /admin/login       │ │ /consumer/login │ │ /meter-reader│
         │ OR                 │ │ /consumer/      │ │ /login       │
         │ /admin/register    │ │ register        │ │              │
         └───────────┬────────┘ └────┬────────────┘ └────┬─────────┘
                     │               │                    │
                     └───────────────┴────────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │ Enter Credentials  │
                    │ Email & Password   │
                    └─────────┬──────────┘
                              │
                    ┌─────────▼──────────┐
                    │ POST /api/auth/    │
                    │ login or register  │
                    └─────────┬──────────┘
                              │
                    ┌─────────▼──────────┐
                    │ Validate Inputs    │
                    │ Check Database     │
                    └─────────┬──────────┘
                              │
              ┌───────────────┴───────────────┐
              │                               │
         ┌────▼──────────┐          ┌─────────▼──────┐
         │ Credentials   │          │ Email Invalid/ │
         │ Valid?        │          │ User Exists?   │
         └────┬──────────┘          └─────────┬──────┘
              │                               │
         YES  │  NO                           │ NO
              │   │                           │
              │   └───────────────┬───────────┘
              │                   │
         ┌────▼────────────┐  ┌───▼──────────────────┐
         │ Check Account   │  │ ❌ ERROR             │
         │ Active Status   │  │ Return Error Message │
         └────┬────────────┘  │ Redirect to Form     │
              │               └─────────────────────┘
              │
         YES  │  NO
              │   │
         ┌────▼────────────┐  ┌─────────────────────┐
         │ Generate        │  │ ❌ Account           │
         │ Sanctum Token   │  │ Deactivated         │
         └────┬────────────┘  │ Show Error           │
              │               └─────────────────────┘
         ┌────▼──────────────────────┐
         │ Return User Data + Token  │
         └────┬──────────────────────┘
              │
         ┌────▼──────────────────┐
         │ Store Token in        │
         │ LocalStorage/Cookies  │
         └────┬──────────────────┘
              │
         ┌────▼──────────────────┐
         │ Check User Role       │
         └─┬──────┬──────────┬───┘
           │      │          │
    ADMIN  │      │  CONSUMER│  METER_READER
           │      │          │
    ┌──────▼──┐ ┌─▼────────┐ ┌──────────▼──┐
    │Dashboard│ │Consumer  │ │ Meter Reader│
    │         │ │Dashboard │ │ Home        │
    │ /dash   │ │          │ │ /meter-     │
    │board    │ │/consumer │ │ reader      │
    └─────────┘ │/dash     │ └─────────────┘
                │board     │
                └──────────┘
```

---

## 2. BILLING & PAYMENT WORKFLOW

```
                    ┌──────────────────────┐
                    │ Meter Reading        │
                    │ Submitted by Reader  │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Create MeterReading │
                    │ Record in Database  │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Update Meter        │
                    │ current_reading     │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Admin Initiates     │
                    │ Bill Generation     │
                    │ (Usually Monthly)   │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ POST /api/bills/    │
                    │ generate            │
                    └──────────┬──────────┘
                               │
              ┌────────────────┴─────────────────┐
              │                                  │
         ┌────▼──────────────┐         ┌────────▼──────────┐
         │ Fetch Consumer    │         │ Fetch Active Meter│
         │ with Meters       │         └────────┬──────────┘
         └────┬──────────────┘                  │
              │                      ┌──────────▼──────────┐
              │                      │ Meter Found?       │
              │                      └─┬──────────────┬───┘
              │                      YES│             │ NO
              │                        │      ┌──────▼─────────┐
              │                        │      │ ❌ ERROR       │
              │                        │      │ No Active Meter│
              │                        │      └────────────────┘
         ┌────▼─────────────────────┐ │
         │ Get Latest Meter Reading │ │
         └────┬─────────────────────┘ │
              │                       │
         ┌────▼─────────────────────┐ │
         │ Fetch Active Tariff      │ │
         │ by Connection Type       │ │
         └────┬─────────────────────┘ │
              │                       │
         ┌────▼──────────────────────┐ │
         │ Tariff Found?             │ │
         └─┬──────────────┬──────────┘ │
         YES│             │ NO         │
           │      ┌──────▼──────────┐  │
           │      │ ❌ ERROR        │  │
           │      │ No Tariff Found │  │
           │      └─────────────────┘  │
           │                           │
         ┌─▼────────────────────────────────┐
         │ Calculate Consumption            │
         │ = Current Reading - Previous     │
         └──────────────┬───────────────────┘
                        │
         ┌──────────────▼───────────────────┐
         │ Calculate Usage Charge           │
         │ max(min_charge,                  │
         │     consumption × rate_per_unit) │
         └──────────────┬───────────────────┘
                        │
         ┌──────────────▼───────────────────┐
         │ Calculate Total Amount           │
         │ = Usage Charge + Service Charge  │
         └──────────────┬───────────────────┘
                        │
         ┌──────────────▼───────────────────┐
         │ Create Bill Record               │
         │ Status: UNPAID                   │
         │ Status: PENDING                  │
         └──────────────┬───────────────────┘
                        │
         ┌──────────────▼───────────────────┐
         │ Return Bill with Details         │
         └──────────────┬───────────────────┘
                        │
         ┌──────────────▼──────────┐
         │ Bill Visible in Admin   │
         │ Dashboard               │
         └──────────────┬──────────┘
                        │
         ┌──────────────▼──────────────────┐
         │ Consumer Notified                │
         │ (SMS/Email)                      │
         │ "New Bill Available"             │
         └──────────────┬──────────────────┘
                        │
         ┌──────────────▼──────────────────┐
         │ Bill Visible in Consumer Portal  │
         │ /consumer/bills                  │
         └──────────────┬──────────────────┘
                        │
         ┌──────────────▼──────────────────┐
         │ Consumer Views Bill              │
         │ Amount Due                       │
         │ Due Date                         │
         └────┬─────────────────────────────┘
              │
         ┌────▼──────────────┐
         │ Pay Now?          │
         └─┬───────────────┬──┘
         YES│              │ NO
            │       ┌──────▼──────────┐
            │       │ Wait or Pay     │
            │       │ Later           │
            │       │ (Bill Overdue   │
            │       │  if not paid    │
            │       │  by due date)   │
            │       └─────────────────┘
            │
      ┌─────▼──────────────────────────┐
      │ Click "Pay Bill"               │
      │ POST /api/payments/process     │
      └─────┬──────────────────────────┘
            │
      ┌─────▼──────────────────────┐
      │ Select Payment Gateway      │
      └──┬──────────┬──────────┬────┘
         │          │          │
    ESEWA│  KHALTI  │ FONEPAY  │
    ┌────▼──┐  ┌───▼──┐  ┌───▼──────┐
    │ Esewa │  │Khalti│  │ Fonepay  │
    │ Portal│  │Portal│  │ Portal   │
    └────┬──┘  └───┬──┘  └───┬──────┘
         │          │         │
         └──────────┴────┬────┘
                         │
            ┌────────────▼─────────────┐
            │ Customer Enters Payment  │
            │ Information              │
            │ (Card/Account Details)   │
            └────────────┬─────────────┘
                         │
            ┌────────────▼─────────────┐
            │ Payment Gateway          │
            │ Processes Transaction    │
            └────────────┬─────────────┘
                         │
            ┌────────────▼──────────────────┐
            │ Transaction Successful?       │
            └──┬────────────────┬───────────┘
            YES│                │ NO
               │        ┌──────▼──────────┐
               │        │ ❌ Payment      │
               │        │ Failed          │
               │        │ Retry or Use    │
               │        │ Different Method│
               │        └─────────────────┘
               │
      ┌────────▼──────────────────────┐
      │ Payment Gateway Sends Callback │
      │ (Success Confirmation)         │
      └────────┬─────────────────────┘
               │
      ┌────────▼──────────────────┐
      │ Backend Receives Callback  │
      │ Verifies Transaction       │
      └────────┬──────────────────┘
               │
      ┌────────▼──────────────────┐
      │ Update Bill Status         │
      │ Status: PAID               │
      │ paid_amount = total_amount │
      │ due_amount = 0             │
      └────────┬──────────────────┘
               │
      ┌────────▼──────────────────┐
      │ Record Payment Transaction │
      │ Create Payment Record      │
      └────────┬──────────────────┘
               │
      ┌────────▼──────────────────┐
      │ Queue Notifications        │
      │ SMS/Email Receipt          │
      └────────┬──────────────────┘
               │
      ┌────────▼──────────────────┐
      │ Consumer Views             │
      │ Updated Bill Status: PAID  │
      │ Payment Receipt            │
      └────────────────────────────┘
```

---

## 3. METER READING FIELD WORKFLOW

```
                    ┌──────────────────────┐
                    │ Meter Reader         │
                    │ Login Portal         │
                    │ /meter-reader/login  │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Redirect to Home    │
                    │ /meter-reader       │
                    └──────────┬──────────┘
                               │
              ┌────────────────┴───────────────┐
              │                                │
         ┌────▼──────────┐         ┌──────────▼──────────┐
         │ Search New    │         │ View Earlier        │
         │ Consumer      │         │ Readings/History    │
         │ /search       │         │ /history            │
         └────┬──────────┘         └─────────────────────┘
              │
         ┌────▼──────────────────┐
         │ Enter Consumer Code   │
         │ (Account Number)      │
         └────┬──────────────────┘
              │
         ┌────▼──────────────────┐
         │ Search Results        │
         │ Display Matches       │
         └────┬──────────────────┘
              │
         ┌────▼──────────────────┐
         │ Select Consumer       │
         │ Click on Result       │
         └────┬──────────────────┘
              │
         ┌────▼──────────────────────────┐
         │ Navigate to Consumer Page     │
         │ /meter-reader/consumer/:code  │
         └────┬──────────────────────────┘
              │
         ┌────▼────────────────────────┐
         │ Display Consumer Info       │
         │ - Name                      │
         │ - Account Number            │
         │ - Current Status            │
         │ - Last Reading Date         │
         │ - Current Meter Value       │
         └────┬────────────────────────┘
              │
         ┌────▼──────────────────────────┐
         │ Click "Record Reading"        │
         │ Navigate to Reading Form      │
         │ /meter-reader/reading/:code   │
         └────┬──────────────────────────┘
              │
         ┌────▼────────────────────────┐
         │ Display Reading Form        │
         │                             │
         │ Fields:                     │
         │ - Current Reading (*)       │
         │ - Reading Date (*)          │
         │ - Meter Photo (Optional)    │
         │ - GPS Location (Optional)   │
         │ - Notes (Optional)          │
         └────┬────────────────────────┘
              │
         ┌────▼────────────────────────┐
         │ Meter Reader Enters:        │
         │ - Current Meter Value       │
         │ - Today's Date              │
         │ - Optional Photo/GPS        │
         └────┬────────────────────────┘
              │
         ┌────▼────────────────────────┐
         │ Click "Submit Reading"      │
         │ POST /api/meter-readings    │
         └────┬────────────────────────┘
              │
         ┌────▼────────────────────────┐
         │ Backend Validates           │
         │ - Consumer Exists?          │
         │ - Meter Exists?             │
         │ - Reading Valid?            │
         └────┬────────────────────────┘
              │
         ┌────┴──────────┬──────────┐
         │               │          │
      VALID           INVALID     ERROR
         │               │          │
    ┌────▼────────┐ ┌───▼─────┐ ┌──▼─────┐
    │ Yes         │ │ No      │ │ Error  │
    └────┬────────┘ └────┬────┘ └───┬────┘
         │               │          │
         │      ┌────────▼─────────┐│
         │      │ ❌ Return Error  ││
         │      │ Show Message     ││
         │      │ Retry Form       ││
         │      └──────────────────┘│
         │                          │
         │                    ┌─────▼───┐
         │                    │ Network │
         │                    │ Error?  │
         │                    └─────┬───┘
         │                          │
    ┌────▼──────────────────────────────┐
    │ Calculate Consumption             │
    │ = Current Reading - Previous      │
    │   Reading                         │
    └────┬──────────────────────────────┘
         │
    ┌────▼──────────────────────────────┐
    │ Create MeterReading Record        │
    │ - meter_id                        │
    │ - consumer_id                     │
    │ - reader_id (logged in user)      │
    │ - current_reading                 │
    │ - previous_reading                │
    │ - consumption (calculated)        │
    │ - reading_date                    │
    │ - latitude/longitude (if any)     │
    │ - meter_image (if any)            │
    │ - source: 'web'                   │
    └────┬──────────────────────────────┘
         │
    ┌────▼──────────────────────────────┐
    │ Update Meter Record               │
    │ - current_reading = new value     │
    │ - last_reading_date = today       │
    └────┬──────────────────────────────┘
         │
    ┌────▼──────────────────────────────┐
    │ Return Success Message            │
    │ with Reading ID                   │
    └────┬──────────────────────────────┘
         │
    ┌────▼──────────────────────────────┐
    │ Show Confirmation to Meter Reader │
    │ "Reading Saved Successfully"      │
    └────┬──────────────────────────────┘
         │
    ┌────▼──────────────────────────────┐
    │ More Readings to Record?          │
    └─┬────────────────────────────┬────┘
    YES│                            │ NO
       │                    ┌───────▼────────┐
       │                    │ Sync Readings  │
       │                    │ /meter-reader/ │
       │                    │ sync           │
       │                    └───────┬────────┘
       │                            │
    ┌──▼──────────────────┐    ┌────▼──────────────┐
    │ Search Next Consumer│    │ View Queue of     │
    │ Click New Search    │    │ Readings Ready    │
    │ /search             │    │ to Batch Sync     │
    └─────────────────────┘    └────┬──────────────┘
                                    │
                        ┌───────────▼────────────┐
                        │ Click "Sync All"       │
                        │ POST /api/meter-       │
                        │ readings/sync          │
                        │ (Batch Upload)         │
                        └───────────┬────────────┘
                                    │
                        ┌───────────▼────────────┐
                        │ Backend Processes      │
                        │ All Readings in Queue  │
                        │ Loop through array     │
                        └───────────┬────────────┘
                                    │
                        ┌───────────▼────────────┐
                        │ For Each Reading:      │
                        │ - Validate             │
                        │ - Create Record        │
                        │ - Mark is_synced=true  │
                        │ - Set synced_at=now()  │
                        │ - source: 'pos'        │
                        └───────────┬────────────┘
                                    │
                        ┌───────────▼────────────┐
                        │ Return Success         │
                        │ "15 readings synced"   │
                        └───────────┬────────────┘
                                    │
                        ┌───────────▼────────────┐
                        │ Clear Queue            │
                        │ Show Confirmation      │
                        │ "Sync Complete"        │
                        └────────────────────────┘
```

---

## 4. COMPLAINT MANAGEMENT WORKFLOW

```
                    ┌──────────────────────┐
                    │ Consumer Has Issue   │
                    │ With Water Service   │
                    └──────────┬───────────┘
                               │
              ┌────────────────┴───────────────┐
              │                                │
         ┌────▼──────────────┐      ┌─────────▼──────────┐
         │ Via Consumer      │      │ Via Citizen Portal │
         │ Portal Login      │      │ (Public)           │
         │                   │      │                    │
         │ /consumer/login   │      │ Public Lookup Page │
         └────┬──────────────┘      └─────────┬──────────┘
              │                               │
    ┌─────────▼────────────────┐   ┌──────────▼──────────┐
    │ Login to Consumer Portal │   │ Public Portal       │
    │ /consumer/dashboard      │   │ Search by Code      │
    └─────────┬────────────────┘   └──────────┬──────────┘
              │                               │
    ┌─────────▼────────────────┐   ┌──────────▼──────────┐
    │ Navigate to Complaints   │   │ Enter Consumer Code │
    │ /consumer/complaints     │   │ (Account Number)    │
    └─────────┬────────────────┘   └──────────┬──────────┘
              │                               │
    ┌─────────▼────────────────┐   ┌──────────▼──────────┐
    │ View Current Complaints  │   │ Find Consumer Info  │
    │ List Page                │   │                     │
    └─────────┬────────────────┘   └──────────┬──────────┘
              │                               │
    ┌─────────▼────────────────┐   ┌──────────▼──────────┐
    │ Click "New Complaint"    │   │ Select Submit       │
    │ or "File Complaint"      │   │ Complaint Button    │
    └─────────┬────────────────┘   └──────────┬──────────┘
              │                               │
    ┌─────────▼────────────────┐              │
    │ Complaint Form Opens     │              │
    └─────────┬────────────────┘              │
              │                               │
    ┌─────────▼────────────────────────────────────────┐
    │ Form Fields:                                     │
    │ - Subject (*required)                            │
    │ - Description (*required)                        │
    │ - Category (Optional)                            │
    │   - No Water                                     │
    │   - Low Pressure                                 │
    │   - Billing Issue                                │
    │   - Meter Issue                                  │
    │   - Other                                        │
    │ - Priority (Optional)                            │
    │   - Low                                          │
    │   - Medium (Default)                             │
    │   - High                                         │
    │   - Critical                                     │
    └─────────┬────────────────────────────────────────┘
              │
         ┌────┴────────────────────────────────────┐
         │                                         │
    ┌────▼──────────────┐                ┌────────▼────────┐
    │ Consumer Portal   │                │ Citizen Portal  │
    │ (Logged In)       │                │ (Public)        │
    └────┬──────────────┘                └────────┬────────┘
         │                                        │
    ┌────▼──────────────────────────┐   ┌────────▼────────────┐
    │ Auto-filled:                  │   │ Auto-filled:       │
    │ - consumer_id (from session)  │   │ - consumer_id      │
    │                               │   │   (from lookup)    │
    └────┬──────────────────────────┘   └────────┬────────────┘
         │                                        │
         └─────────────┬──────────────────────────┘
                       │
           ┌───────────▼───────────┐
           │ Consumer Fills Form   │
           │ - Subject             │
           │ - Description         │
           │ - Category (optional) │
           │ - Priority (optional) │
           └───────────┬───────────┘
                       │
           ┌───────────▼───────────┐
           │ Validates Fields      │
           │ - Subject not empty   │
           │ - Description content │
           └───────────┬───────────┘
                       │
           ┌───────────▼───────────┐
           │ Click "Submit"        │
           │ POST /api/complaints  │
           └───────────┬───────────┘
                       │
           ┌───────────▼───────────────────┐
           │ Backend Validates Data        │
           │ - Consumer ID valid?          │
           │ - Required fields present?    │
           └───────────┬───────────────────┘
                       │
           ┌───────┬───▼────┬──────┐
           │       │        │      │
        VALID  INVALID   ERROR  NETWORK
           │       │        │      │
        YES│   ┌───▼──────┐ │   ┌──▼──┐
           │   │ ❌ Error ││   │ Error
           │   │ Return   ││   │ Retry
           │   │ Validation   │
           │   │ Errors   ││   │
           │   └──────────┘ │   └─────┘
           │               │
      ┌────▼─────────────────────────┐
      │ Generate Ticket Number       │
      │ Format: TKT-XXXXX            │
      │ (8-char random)              │
      └────┬─────────────────────────┘
           │
      ┌────▼─────────────────────────┐
      │ Create Complaint Record      │
      │ ticket_number                │
      │ consumer_id                  │
      │ subject                      │
      │ description                  │
      │ category                     │
      │ priority                     │
      │ status: 'PENDING'            │
      │ created_by: logged in user   │
      │ created_at: now()            │
      └────┬─────────────────────────┘
           │
      ┌────▼─────────────────────────┐
      │ Queue Notification           │
      │ - SMS to Consumer            │
      │ - Email to Consumer          │
      │ - Email to Admin (Pending)   │
      │ "TKT-XXXXX created"          │
      └────┬─────────────────────────┘
           │
      ┌────▼─────────────────────────┐
      │ Return Complaint Details     │
      │ Status Code: 201 Created     │
      │ Show Ticket Number           │
      │ "Complaint Registered!"      │
      └────┬─────────────────────────┘
           │
      ┌────▼─────────────────────────┐
      │ Admin Views Complaints       │
      │ Dashboard                    │
      │ /complaints                  │
      │ Sort/Filter by:              │
      │ - Status (Pending, etc)      │
      │ - Priority (Low to Critical) │
      │ - Assigned To (Employee)     │
      │ - Consumer ID                │
      └────┬─────────────────────────┘
           │
      ┌────▼──────────────────────────────┐
      │ Admin Reviews New Complaint       │
      │ Status: PENDING                   │
      │ Click to View Details             │
      └────┬──────────────────────────────┘
           │
      ┌────▼────────────────────────┐
      │ Admin Takes Action          │
      └─┬────────────┬──────────┬───┘
        │            │          │
     ASSIGN       RESOLVE     CLOSE
        │            │          │
   ┌────▼────┐  ┌────▼────┐ ┌──▼───┐
   │ Assign  │  │ Resolve │ │ Close │
   │ to      │  │ Issue   │ │       │
   │Employee │  │ Now     │ │       │
   └────┬────┘  └────┬────┘ └──┬───┘
        │             │         │
   ┌────▼──────────────────────────┐
   │ Select Action Form            │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ ASSIGN Flow                   │
   │ Select Employee/Worker        │
   │ PUT /api/complaints/{id}/     │
   │ assign                        │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Update Complaint:             │
   │ - assigned_to: employee_id    │
   │ - assigned_at: now()          │
   │ - status: IN_PROGRESS         │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Send Notification             │
   │ - Email to Assigned Employee  │
   │ - SMS to Employee             │
   │ "New complaint assigned"      │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Employee Works on Issue       │
   │ (Field Work/Investigation)    │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ RESOLVE Flow                  │
   │ Employee/Admin Submits        │
   │ Resolution                    │
   │ PUT /api/complaints/{id}/     │
   │ resolve                       │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Form: Resolution Notes        │
   │ (What was done to fix)        │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Update Complaint:             │
   │ - status: RESOLVED            │
   │ - resolved_at: now()          │
   │ - resolution_notes: text      │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Notify Consumer               │
   │ - SMS: "Issue Resolved"       │
   │ - Email: Details              │
   │ - Consumer Portal Alert       │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Consumer Views Complaint      │
   │ Status: RESOLVED              │
   │ See Resolution Notes          │
   │ Satisfied?                    │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ CLOSE Flow                    │
   │ Consumer/Admin Closes Issue   │
   │ PUT /api/complaints/{id}/     │
   │ close                         │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Update Complaint:             │
   │ - status: CLOSED              │
   │ - closed_at: now()            │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Final Notification            │
   │ - SMS: "Case Closed"          │
   │ - Email Confirmation          │
   └────┬──────────────────────────┘
        │
   ┌────▼──────────────────────────┐
   │ Complaint Archived            │
   │ Removed from Active List      │
   │ Available in History          │
   └────────────────────────────────┘
```

---

## 5. COMPLETE CONSUMER JOURNEY FLOWCHART

```
┌──────────────────────────────────────────────────────────────────┐
│                  COMPLETE CONSUMER LIFECYCLE                     │
└──────────────────────────────────────────────────────────────────┘

                    ┌──────────────────┐
                    │ New Consumer or  │
                    │ Existing Citizen │
                    │ Needs Water      │
                    └────────┬─────────┘
                             │
                ┌────────────▼────────────┐
                │ Visit Utility Website   │
                │ Landing Page            │
                └────────────┬────────────┘
                             │
          ┌──────────────────┴──────────────────┐
          │                                     │
     ┌────▼────────────┐              ┌────────▼────────┐
     │ New Consumer    │              │ Existing Citizen│
     │ Register        │              │ Public Lookup   │
     └────┬────────────┘              └────────┬────────┘
          │                                    │
     ┌────▼───────────────────┐       ┌───────▼───────────┐
     │ POST /api/auth/        │       │ POST /api/        │
     │ register               │       │ citizen/lookup    │
     │                        │       │ + POST citizen/   │
     │ Fill Form:             │       │ bills/complaints  │
     │ - Name                 │       │                   │
     │ - Email                │       │ Without Login:    │
     │ - Phone                │       │ - View Bills      │
     │ - Password             │       │ - Pay Citizen     │
     │ - Role: consumer       │       │ - File Complaint  │
     └────┬───────────────────┘       └──────────┬────────┘
          │                                      │
     ┌────▼──────────────────┐          ┌───────▼────────┐
     │ Account Created       │          │ For Portal:    │
     │ Token Generated       │          │ Register First │
     │ Redirect to Dashboard │          └───────┬────────┘
     └────┬──────────────────┘                  │
          │                          ┌──────────▼─────────┐
          │                          │ Then Login & Get   │
          │                          │ Full Account       │
          │                          └──────────┬─────────┘
          │                                     │
          └─────────────────────┬───────────────┘
                                │
                    ┌───────────▼────────────┐
                    │ MONTH 1: Day 1-28      │
                    │                        │
                    │ Consumer Gets Water    │
                    │ Service Connected      │
                    │ Meter Installed        │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │ MONTH 1: Day 25-30     │
                    │                        │
                    │ Meter Reader Visits    │
                    │ (Monthly Reading)      │
                    │                        │
                    │ POST /api/meter-       │
                    │ readings               │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │ Reading Recorded:      │
                    │ - Current Value: 1000  │
                    │ - Previous: 0          │
                    │ - Consumption: 1000    │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │ MONTH 2: Day 1         │
                    │                        │
                    │ Admin Generates Bills  │
                    │ POST /api/bills/       │
                    │ generate               │
                    │                        │
                    │ Calculations:          │
                    │ - Consumption: 1000    │
                    │ - Rate: $0.50/unit     │
                    │ - Usage: $500          │
                    │ - Service: $20         │
                    │ - TOTAL: $520          │
                    │ - DUE DATE: Day 15     │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │ Bill Created           │
                    │ Status: UNPAID         │
                    │                        │
                    │ Queue Notification:    │
                    │ SMS/Email to Consumer  │
                    │ "Bill Available: $520" │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │ Consumer Logs In       │
                    │ /consumer/login        │
                    │                        │
                    │ Token Generated        │
                    │ Redirects to Dashboard │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │ Consumer Views Bill    │
                    │ /consumer/bills        │
                    │                        │
                    │ See:                   │
                    │ - Due Amount: $520     │
                    │ - Due Date: Day 15     │
                    │ - Breakdown            │
                    │ - Download Option      │
                    └───────────┬────────────┘
                                │
        ┌───────────────────────┴───────────────────┐
        │                                           │
   ┌────▼───────────────────┐          ┌───────────▼────┐
   │ Scenario A: PAY ON TIME│          │ Scenario B:    │
   │ (Day 5-15)             │          │ LATE PAYMENT   │
   │                        │          │ (Day 16+)      │
   └────┬───────────────────┘          └───────────┬────┘
        │                                          │
   ┌────▼─────────────────────────┐   ┌──────────▼──────────┐
   │ Click "Pay Bill"              │   │ Payment Not Made    │
   │ /consumer/payments            │   │ by Due Date         │
   └────┬─────────────────────────┘   │                     │
        │                              │ System Detects:    │
   ┌────▼─────────────────────────┐   │ Bill Status:       │
   │ Select Payment Gateway:       │   │ Overdue            │
   │ - Esewa                       │   │                    │
   │ - Khalti                      │   │ GET /api/bills/    │
   │ - Fonepay                     │   │ overdue            │
   └────┬─────────────────────────┘   └────────┬───────────┘
        │                                       │
   ┌────▼─────────────────────────┐   ┌────────▼───────────┐
   │ POST /api/payments/process    │   │ Admin Sees         │
   │ Redirects to Gateway          │   │ Overdue Bills List │
   │ Customer Completes Payment    │   │ Sends Reminder     │
   └────┬─────────────────────────┘   │ SMS/Email:         │
        │                              │ "Payment Due"      │
   ┌────▼─────────────────────────┐   └────────┬───────────┘
   │ Gateway Processes             │           │
   │ Transaction                   │   ┌───────▼──────────┐
   └────┬─────────────────────────┘   │ Consumer Pays     │
        │                              │ Late (Day 20)     │
   ┌────▼─────────────────────────┐   │                   │
   │ Gateway Sends Callback        │   │ Applies Penalty:  │
   │ Success Notification          │   │ $50 Late Fee      │
   └────┬─────────────────────────┘   │                   │
        │                              │ POST /api/        │
   ┌────▼──────────────────────────┐  │ payments/process  │
   │ Backend Updates Bill          │  │                   │
   │ - Status: PAID                │  └───────┬───────────┘
   │ - paid_amount: $520           │          │
   │ - due_amount: $0              │  ┌───────▼──────────┐
   │ - paid_at: now()              │  │ Payment Complete │
   │                               │  │ Status: PAID     │
   │ Create Payment Record         │  │ Total Paid: $570 │
   │ Queue Receipt Notification    │  │ (incl. penalty)  │
   └────┬──────────────────────────┘  │                  │
        │                              │ Queue Receipt    │
   ┌────▼──────────────────────────┐  │ Notification     │
   │ Send Notification             │  └────────┬─────────┘
   │ - Email Receipt with          │           │
   │   Payment Details             │           │
   │ - SMS Confirmation            │  ┌────────▼───────┐
   │ - Portal Alert                │  │ Both Scenarios: │
   └────┬──────────────────────────┘  │ Bill is PAID    │
        │                              │ Next Billing    │
        └──────────────┬───────────────┘ Month Begins    │
                       │                 └────────────────┘
        ┌──────────────▼──────────────────────────────┐
        │ Consumer Sees Updated Status                │
        │ /consumer/bills                             │
        │ Status: PAID                                │
        │ View Receipt/Proof of Payment               │
        │ Download Invoice                            │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ MONTH 3: Day 25-30                          │
        │                                             │
        │ Meter Reader Records New Reading:           │
        │ Previous: 1000                              │
        │ Current: 2050                               │
        │ Consumption: 1050                           │
        │                                             │
        │ Cycle Repeats...                            │
        │ (New Bill Generation)                       │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ DURING ANY MONTH:                           │
        │ Consumer Encounters ISSUE/PROBLEM           │
        │                                             │
        │ Options:                                    │
        │ 1. No Water Supply                          │
        │ 2. Low Pressure                             │
        │ 3. High Bill Amount                         │
        │ 4. Meter Not Working                        │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ File Complaint                              │
        │ /consumer/complaints                        │
        │ POST /api/complaints                        │
        │                                             │
        │ Fill:                                       │
        │ - Subject                                   │
        │ - Description                               │
        │ - Category                                  │
        │ - Priority                                  │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ Complaint Created                           │
        │ Ticket: TKT-ABC123                          │
        │ Status: PENDING                             │
        │                                             │
        │ Consumer Notified:                          │
        │ SMS: "Complaint filed: TKT-ABC123"          │
        │ Email: Full Details                         │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ Admin Reviews Complaint                     │
        │ Assigns to Field Technician                 │
        │ Status Changed: IN_PROGRESS                 │
        │                                             │
        │ Technician Notified:                        │
        │ "New Complaint Assigned"                    │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ Technician Investigates                     │
        │ (Visits Consumer Location)                  │
        │ Identifies Issue                            │
        │ Performs Repair/Fix                         │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ Admin Marks Complaint RESOLVED              │
        │ POST /api/complaints/{id}/resolve           │
        │                                             │
        │ Add Resolution Notes:                       │
        │ "Pipe repaired, water restored"             │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ Consumer Notified:                          │
        │ SMS: "Your complaint has been resolved"     │
        │ Email: Resolution Details                   │
        │ Portal: Status Changed to RESOLVED          │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ Consumer Verifies Resolution                │
        │ Views Complaint Details                     │
        │ Satisfied?                                  │
        │                                             │
        │ YES → System Closes Complaint               │
        │ NO → Reopen/Update Complaint                │
        └──────────────┬──────────────────────────────┘
                       │
        ┌──────────────▼──────────────────────────────┐
        │ LONG TERM: Monthly Cycle Continues          │
        │                                             │
        │ Each Month:                                 │
        │ 1. Meter Reading (Day 25-30)                │
        │ 2. Bill Generation (Day 1-5)                │
        │ 3. Consumer Payment (Day 5-15)              │
        │ 4. Payment Recording                        │
        │ 5. Any Complaints/Issues Tracked            │
        │                                             │
        │ Benefits:                                   │
        │ - Regular Water Supply                      │
        │ - Transparent Billing                       │
        │ - Issue Resolution                          │
        │ - Payment Tracking                          │
        │ - Service Quality                           │
        └─────────────────────────────────────────────┘
```

---

## 6. DATA SYNCHRONIZATION FLOW

```
                    ┌─────────────────────┐
                    │ Meter Reader App    │
                    │ (Offline Capable)   │
                    └────────────┬────────┘
                                 │
                    ┌────────────▼─────────────┐
                    │ Record Readings         │
                    │ Locally (No Internet)   │
                    │ Store in App Cache      │
                    └────────────┬─────────────┘
                                 │
              ┌──────────────────┴──────────────────┐
              │                                     │
         ┌────▼─────────┐                ┌─────────▼──────┐
         │ Single       │                │ Batch of       │
         │ Reading      │                │ Readings       │
         └────┬─────────┘                └─────────┬──────┘
              │                                    │
         ┌────▼──────────────┐           ┌────────▼──────────┐
         │ POST /api/meter-  │           │ Queue Multiple    │
         │ readings          │           │ Readings in Local │
         │ (Immediate Sync)  │           │ Storage           │
         └────┬──────────────┘           └────────┬──────────┘
              │                                   │
         ┌────▼──────────────┐           ┌────────▼──────────┐
         │ Real-time Upload  │           │ When Internet     │
         │ Single Record     │           │ Available:        │
         │ Status: PENDING   │           │ POST /api/meter-  │
         └────┬──────────────┘           │ readings/sync     │
              │                          │ (Batch Upload)    │
         ┌────▼──────────────┐           └────────┬──────────┘
         │ Wait for Response │
         │ Backend           │           ┌────────▼──────────┐
         │ Processing        │           │ Send All Queued   │
         └────┬──────────────┘           │ Readings Array    │
              │                          │ readings: [...]   │
         ┌────▼──────────────┐           │ Format:           │
         │ Update UI         │           │ {                 │
         │ Status Message    │           │   readings: [     │
         │ "Uploaded"        │           │     { reading1 }, │
         └────┬──────────────┘           │     { reading2 }  │
              │                          │   ]               │
         ┌────▼──────────────┐           │ }                 │
         │ Reading Synced    │           └────────┬──────────┘
         │ in System         │                    │
         │ Ready for Billing │           ┌────────▼──────────┐
         └──────────────────┘            │ Backend Loops     │
                                         │ Through Array     │
                                         │ Validates Each    │
                                         │ Reading           │
                                         └────────┬──────────┘
                                                  │
                                         ┌────────▼──────────┐
                                         │ For Each Valid    │
                                         │ Reading:          │
                                         │ - Create Record   │
                                         │ - Mark Synced=Yes │
                                         │ - Set Source='pos'│
                                         │ - synced_at=now() │
                                         └────────┬──────────┘
                                                  │
                                         ┌────────▼──────────┐
                                         │ Return Success    │
                                         │ "{N} readings     │
                                         │ synced"           │
                                         └────────┬──────────┘
                                                  │
                                         ┌────────▼──────────┐
                                         │ Clear Local Queue │
                                         │ Mark as Uploaded  │
                                         │ Show Confirmation │
                                         │ "Sync Complete"   │
                                         └────────────────────┘
```

---

## 7. ROLE-BASED ACCESS CONTROL FLOW

```
                    ┌──────────────────────┐
                    │ User Requests Route  │
                    │ with Token           │
                    └──────────┬───────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Middleware Check:   │
                    │ auth:sanctum        │
                    └──────────┬──────────┘
                               │
              ┌────────────────┴────────────────┐
              │                                 │
         ┌────▼─────────┐            ┌─────────▼──────┐
         │ Token Valid? │            │ Token Valid?   │
         └────┬─────────┘            └─────────┬──────┘
         YES  │  NO                            │ YES
              │   │                            │
              │   └──────┬─────────────────────┘
              │          │
              │     ┌────▼──────────┐
              │     │ ❌ 401 Error  │
              │     │ Unauthorized  │
              │     │ "Unauthent."  │
              │     └───────────────┘
              │
         ┌────▼─────────────────┐
         │ Decode Token         │
         │ Extract User Info    │
         │ Get User Role        │
         └────┬─────────────────┘
              │
         ┌────▼──────────────────────┐
         │ Check User Role            │
         │ Against Route Permissions  │
         └─┬────────┬────────────┬────┘
           │        │            │
        ADMIN  CONSUMER  METER_READER
           │        │            │
    ┌──────▼────┐ ┌─▼──────┐ ┌───▼─────┐
    │ Can Access│ │Can      │ │ Can     │
    │ ALL Routes│ │Access   │ │ Access  │
    │ Dashboard │ │Consumer │ │ Reader  │
    │ Consumers │ │Portal   │ │ Portal  │
    │ Billing   │ │Routes   │ │ Routes  │
    │ Payments  │ │/consumer│ │/meter-  │
    │ Reports   │ │/*       │ │reader/* │
    │ etc       │ │         │ │         │
    └─────┬─────┘ └────┬────┘ └───┬─────┘
          │            │          │
         ✓ Access     ✓ Access    ✓ Access
         Allowed      Allowed     Allowed
          │            │          │
    ┌─────▼────────────▼──────────▼─────────┐
    │ Execute Request Handler/Controller    │
    │ Process Business Logic                │
    │ Access Database                       │
    │ Return Response                       │
    └─────┬────────────────────────────────┘
          │
    ┌─────▼────────────────────────────────┐
    │ Return Success Response              │
    │ HTTP 200/201 + Data                  │
    │ Token Remains Valid                  │
    │ Frontend Stores Token                │
    └──────────────────────────────────────┘

    IF ACCESS DENIED (Wrong Role):
         │
    ┌────▼──────────────┐
    │ ❌ 403 Error      │
    │ Forbidden         │
    │ "Access Denied"   │
    │ Redirect to Login │
    └───────────────────┘
```

---

## 8. PAYMENT GATEWAY INTEGRATION FLOW

```
    ┌──────────────────────────────────────────────────────────────┐
    │           MULTI-GATEWAY PAYMENT PROCESSING                  │
    └──────────────────────────────────────────────────────────────┘

                    ┌─────────────────┐
                    │ Consumer Selects│
                    │ Pay Bill        │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │ Choose Gateway  │
                    └─┬──────┬───┬────┘
                      │      │   │
          ┌───────────┴──┐ ┌─┴────────┐
          │              │ │          │
      ┌───▼──┐      ┌────▼─┐    ┌────▼──┐
      │Esewa │      │Khalti│    │Fonepay│
      │      │      │      │    │       │
      └───┬──┘      └────┬─┘    └────┬──┘
          │              │          │
    ┌─────▼────────┐ ┌──▼───────┐ ┌─▼────────┐
    │POST /api/    │ │POST /api/│ │POST /api/│
    │payments/     │ │payments/ │ │payments/ │
    │process       │ │process   │ │process   │
    │ {            │ │ {        │ │ {        │
    │   bill_id    │ │  bill_id │ │  bill_id │
    │   amount     │ │  amount  │ │  amount  │
    │   gateway:   │ │  gateway │ │  gateway │
    │   'esewa'    │ │  'khalti'│ │ 'fonepay'│
    │ }            │ │ }        │ │ }        │
    └─────┬────────┘ └──┬───────┘ └─┬────────┘
          │             │           │
    ┌─────▼──────────────┴───────────┴─────────┐
    │ Backend Payment Handler/Service          │
    │ - Validate Bill Amount                   │
    │ - Check Bill Status                      │
    │ - Generate Transaction ID                │
    │ - Create Payment Record (Pending)        │
    └─────┬──────────────────────────────────┘
          │
    ┌─────▼────────────────────────────────────┐
    │ Prepare Request for Gateway              │
    │ - Consumer Amount                        │
    │ - Description                            │
    │ - Return URL (Callback)                  │
    │ - Merchant Key/Credentials               │
    └─────┬────────────────────────────────────┘
          │
    ┌─────▼────────────────────────────────────┐
    │ Redirect Consumer to Gateway              │
    │ /esewa.com.np/pay or                     │
    │ /khalti.com/pay or                       │
    │ /fonepay.com/pay                         │
    └─────┬────────────────────────────────────┘
          │
    ┌─────▼────────────────────────────────────┐
    │ Consumer on Gateway Website              │
    │ Enter Payment Details:                   │
    │ - Card Number / Account                  │
    │ - Expiry / PIN                           │
    │ - OTP / 2FA if needed                    │
    └─────┬────────────────────────────────────┘
          │
    ┌─────▼────────────────────────────────────┐
    │ Payment Gateway Processes                │
    │ Validates with Bank/Provider             │
    │ Completes Transaction                    │
    └─┬───────────────────┬────────────────────┘
      │                   │
   SUCCESS            FAILURE/DECLINE
      │                   │
  ┌───▼─────────┐    ┌────▼──────────┐
  │Transaction  │    │ ❌ Error      │
  │ Successful  │    │ Payment Failed │
  └───┬─────────┘    │ Retry or Use  │
      │              │ Different Card│
  ┌───▼─────────────────────────────┐
  │ Gateway Redirects Consumer Back │
  │ to Callback URL with:           │
  │ - transaction_id                │
  │ - status: SUCCESS               │
  │ - reference_code                │
  │ - signature (for verification)  │
  └───┬─────────────────────────────┘
      │
  ┌───▼────────────────────────────────┐
  │ POST /api/payments/callback         │
  │ or                                  │
  │ Backend Polls Gateway Status        │
  │ GET gateway/check_status            │
  │ ?transaction_id=XXX                 │
  └───┬────────────────────────────────┘
      │
  ┌───▼────────────────────────────────┐
  │ Backend Verifies:                  │
  │ - Transaction ID Valid             │
  │ - Signature Matches                │
  │ - Amount Matches Bill              │
  │ - Gateway Confirms Payment         │
  └───┬────────────────────────────────┘
      │
  ┌───▼────────────────────────────────┐
  │ All Checks Pass?                   │
  └─┬─────────────────┬────────────────┘
    │ YES             │ NO
    │          ┌──────▼──────┐
    │          │ ❌ Mark as  │
    │          │ Failed      │
    │          │ Fraud Flag? │
    │          └─────────────┘
    │
  ┌─▼────────────────────────────────────┐
  │ Update Bill Record:                  │
  │ - Status: PAID                       │
  │ - paid_amount: total_amount          │
  │ - due_amount: 0                      │
  │ - paid_at: now()                     │
  │ - payment_ref: transaction_id        │
  │ - payment_method: gateway_name       │
  └──┬─────────────────────────────────┘
     │
  ┌──▼─────────────────────────────────┐
  │ Create Payment Record:               │
  │ - bill_id                            │
  │ - amount: paid_amount                │
  │ - transaction_id                     │
  │ - reference_code                     │
  │ - gateway_response: full_response    │
  │ - payment_date: now()                │
  │ - status: COMPLETED                  │
  └──┬─────────────────────────────────┘
     │
  ┌──▼─────────────────────────────────┐
  │ Queue Notifications:                │
  │ - Email to Consumer                 │
  │   Subject: "Payment Received"       │
  │   Body: Receipt Details             │
  │ - SMS to Consumer                   │
  │   "Thank you! Payment confirmed"    │
  │ - Email to Admin                    │
  │   "Payment received for Bill XXX"   │
  └──┬─────────────────────────────────┘
     │
  ┌──▼─────────────────────────────────┐
  │ Return Success to Consumer          │
  │ Redirect to:                        │
  │ /consumer/payments?success=true     │
  │ Show Payment Confirmation           │
  │ - Transaction ID                    │
  │ - Amount Paid                       │
  │ - Date/Time                         │
  │ - Receipt Download Option           │
  └──┬─────────────────────────────────┘
     │
  ┌──▼─────────────────────────────────┐
  │ Consumer Views Updated:             │
  │ - Bill Status: PAID ✓               │
  │ - Dashboard: Amount Due = 0         │
  │ - Payment History: Shows Payment    │
  │ - Receipt: Available for Download   │
  │                                     │
  │ Flow Complete ✓                     │
  └─────────────────────────────────────┘
```

---

# Summary of All Workflows

| Workflow | Entry Point | Main Actors | Output |
|----------|-------------|------------|--------|
| **Authentication** | Login/Register Pages | User, System | Sanctum Token + User Data |
| **Billing** | Bill Generation | Admin, System, Consumer | Bill Record + Payment Link |
| **Payment** | Pay Bill Button | Consumer, Gateway, System | Payment Confirmation |
| **Meter Reading** | Mobile App | Meter Reader, Field | Reading Records |
| **Batch Sync** | Sync Page | Meter Reader, System | Synced Readings |
| **Complaints** | Complaints Form | Consumer, Admin, Staff | Ticket + Status Updates |
| **Consumer Journey** | Registration | Consumer, Admin, System | Monthly Billing Cycle |
| **Role Access** | Any Request | User, Middleware | Allow/Deny Access |
| **Payment Gateway** | Pay Button | Consumer, Gateway, System | Paid Bill + Receipt |

