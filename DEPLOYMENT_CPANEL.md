# cPanel Deployment & Hosting Guide for SWMS

<div align="center">
  <h3>🏢 Dedicated cPanel Hosting & Shared Server Manual</h3>
  <p>Visual step-by-step guide for configuring cPanel databases, symlinking document roots, managing PHP 8.2+ extensions, and setting up SSL certificates for SWMS.</p>
  
  [![cPanel](https://img.shields.io/badge/cPanel-Shared%20%2F%20VPS-FF6C2C?style=for-the-badge&logo=cpanel&logoColor=white)](#step-1-cpanel-directory-structure--symlink-routing)
  [![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](#step-2-mysql-database--user-privilege-setup)
  [![SSL](https://img.shields.io/badge/SSL-AutoSSL%20%2F%20Let's%20Encrypt-003366?style=for-the-badge&logo=letsencrypt&logoColor=white)](#step-7-ssl--https-enforcement)
</div>

---

## 🏛️ Step 1: cPanel Directory Structure & Symlink Routing

In cPanel shared hosting environments, your primary domain defaults to serving from `/home/username/public_html`. For maximum security, the SWMS application code resides in `/home/username/SWMS`, and only the `/public` folder is exposed to the web.

```mermaid
flowchart TD
    subgraph cPanelHome ["🏠 cPanel Home Directory (/home/username/)"]
        subgraph AppRoot ["🔒 Application Root (/SWMS) - Private"]
            Backend["📂 /app, /config, /routes, /storage"]
            Env["📄 .env (Database & SMTP Secrets)"]
            PublicDir["📂 /public (Laravel Front Controller & Build Assets)"]
        end

        subgraph WebRoot ["🌐 cPanel Web Root (/public_html) - Public"]
            Symlink["🔗 Symlink / Document Root Pointing to /SWMS/public"]
        end
    end

    Client["💻 Client Browser / PWA"] -->|HTTPS Request| WebRoot
    WebRoot -->|Routes seamlessly| PublicDir
    PublicDir <-->|Accesses core| Backend & Env
```

### 🔧 Routing Options in cPanel Domain Manager

| Option | Setup Method in cPanel | Recommended For |
| :--- | :--- | :--- |
| **Option A: Addon Domain** | In **Domains** $\rightarrow$ Set Document Root to `/home/username/SWMS/public` | 🟢 Dedicated utility domain (e.g., `water.gov.np`) |
| **Option B: Subdomain** | In **Domains** $\rightarrow$ Set Document Root to `/home/username/SWMS/public` | 🟢 Portal subdomains (e.g., `portal.municipality.gov.np`) |
| **Option C: Main Domain Symlink** | SSH Terminal: `ln -s /home/username/SWMS/public /home/username/public_html` | 🟡 When hosting directly on primary cPanel domain |

---

## 🗄️ Step 2: MySQL Database & User Privilege Setup

```mermaid
flowchart LR
    CreateDB["1️⃣ Create MySQL Database\n(e.g., user_swms)"] --> CreateUser["2️⃣ Create MySQL User\n(e.g., user_swmsadmin)"]
    CreateUser --> AssignUser["3️⃣ Assign User to Database"]
    AssignUser --> GrantPriv["4️⃣ Grant ALL PRIVILEGES\n(ALTER, CREATE, DELETE, INSERT, SELECT, UPDATE)"]
    GrantPriv --> NoteCreds["✅ Note Down Credentials\nfor .env file"]
```

---

## 🚀 Step 3: Deployment Execution Workflow

You can deploy SWMS to cPanel using either Git via Terminal (Recommended) or the File Manager ZIP upload method.

```mermaid
sequenceDiagram
    autonumber
    actor DevOps as 👨‍💻 Utility IT Administrator
    participant Terminal as 🖥️ cPanel SSH / Terminal
    participant Git as 📦 GitHub Repository
    participant Composer as 🐘 Composer Engine
    participant DB as 🗄️ MySQL Database

    DevOps->>Terminal: Open cPanel Terminal or SSH
    Terminal->>Git: git clone https://github.com/org/SWMS.git ~/SWMS
    Terminal->>Terminal: cd ~/SWMS && cp .env.cpanel .env
    
    DevOps->>Terminal: Update .env with MySQL credentials & APP_URL
    Terminal->>Composer: composer install --optimize-autoloader --no-dev
    Composer-->>Terminal: Vendor dependencies installed
    
    Terminal->>Terminal: php artisan key:generate --force
    Terminal->>DB: php artisan migrate --force --seed
    DB-->>Terminal: Tables migrated & admin roles seeded
    
    Terminal->>Terminal: php artisan config:cache && route:cache && view:cache
    Terminal->>Terminal: chmod -R 775 storage bootstrap/cache
    DevOps-->>Terminal: 🎉 Deployment Complete. Visit HTTPS URL.
```

---

## 🐘 Step 4: PHP Version & Extension Matrix

In cPanel $\rightarrow$ **Select PHP Version** (or **MultiPHP Manager**), ensure PHP 8.2 or 8.3 is active with the following extensions toggled **ON**:

| PHP Extension | Status Requirement | Operational Function in SWMS |
| :--- | :---: | :--- |
| `pdo_mysql` / `mysqli` | 🔴 **Mandatory** | MySQL relational database driver |
| `mbstring` | 🔴 **Mandatory** | UTF-8 bilingual character encoding (English / Nepali) |
| `openssl` | 🔴 **Mandatory** | Sanctum authentication token encryption |
| `bcmath` | 🔴 **Mandatory** | High-precision tariff and late fee slab calculation |
| `curl` / `json` | 🔴 **Mandatory** | Payment gateway APIs (Esewa, Khalti, Fonepay) |
| `gd` / `exif` | 🟡 Recommended | Image processing for meter reader dial photographs |
| `opcache` | 🟢 Recommended | Bytecode caching for instant response times |

---

## 🔒 Step 5: File Permissions (cPanel File Manager)

If you do not have SSH terminal access, configure file permissions directly in the cPanel **File Manager**:

1. Navigate to `/home/username/SWMS/storage`
2. Right-click the `storage` folder $\rightarrow$ Click **Change Permissions** $\rightarrow$ Set to `775` (User: Read/Write/Execute, Group: Read/Write/Execute, World: Read/Execute)
3. Navigate to `/home/username/SWMS/bootstrap/cache`
4. Right-click the `cache` folder $\rightarrow$ Click **Change Permissions** $\rightarrow$ Set to `775`

---

## ⚡ Step 6: Automated Cron Job Setup in cPanel

In cPanel $\rightarrow$ **Cron Jobs**, add the following entry under **Add New Cron Job** with the interval set to **Once Per Minute (`* * * * *`)**:

```bash
/usr/local/bin/php /home/username/SWMS/artisan schedule:run >> /dev/null 2>&1
```

---

## 🌐 Step 7: SSL & HTTPS Enforcement

In cPanel $\rightarrow$ **SSL/TLS Status**:
1. Select your SWMS domain or subdomain.
2. Click **Run AutoSSL** (or install your custom Let's Encrypt / SSL certificate).
3. Open `/home/username/SWMS/.env` and verify that `APP_URL` starts with `https://`:
   ```env
   APP_URL=https://yourwaterdomain.com
   APP_FRONTEND_URL=https://yourwaterdomain.com
   ```
4. Run `php artisan config:cache` in terminal to apply HTTPS routing rules.

---

## ❓ cPanel Troubleshooting Flowchart

```mermaid
flowchart TD
    Issue["❌ Issue: Blank Screen or HTTP 500 Error in cPanel"] --> LogCheck["🔍 Check cPanel Error Log or /storage/logs/laravel.log"]
    
    LogCheck --> PermCheck{"📂 Permission Denied on /storage?"}
    PermCheck -- "Yes" --> FixPerm["⚡ In File Manager: Right-click /storage -> Set permissions to 775"]
    PermCheck -- "No" --> DBCheck{"🗄️ Access Denied for user@localhost to database?"}
    
    DBCheck -- "Yes" --> FixDB["⚡ Check cPanel MySQL Databases: Make sure user is added to DB with ALL PRIVILEGES"]
    DBCheck -- "No" --> CacheCheck{"🔄 Configuration Cache Stale?"}
    
    CacheCheck -- "Yes" --> FixCache["⚡ Run in cPanel Terminal: php artisan config:clear && php artisan cache:clear"]
```

---
<div align="center">
  <p>cPanel Production Hosting Manual — Smart Water Management System</p>
</div>
