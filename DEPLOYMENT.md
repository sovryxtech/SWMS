# SWMS Production Deployment Guide (Linux / cPanel)

<div align="center">
  <h3>🚀 Enterprise Server Scaffolding & Zero-Downtime Deployment Manual</h3>
  <p>Step-by-step instructions for hosting the SWMS Laravel 12 API + pre-built React 19 frontend on cPanel and dedicated VPS environments without requiring Node.js on production servers.</p>
  
  [![Deployment](https://img.shields.io/badge/Deployment-cPanel%20%2F%20VPS-007ACC?style=for-the-badge&logo=cpanel&logoColor=white)](#step-1-server-architecture--document-root)
  [![Runtime](https://img.shields.io/badge/PHP-8.2+-777BB4?style=for-the-badge&logo=php&logoColor=white)](#step-9-php-configuration--required-extensions)
  [![Database](https://img.shields.io/badge/Database-MySQL%208%20%2F%20Postgres-316192?style=for-the-badge&logo=mysql&logoColor=white)](#step-12-create-database--user)
</div>

---

## 🏛️ Production Server Architecture

SWMS utilizes an artifact-based deployment model where the React 19 frontend is pre-built locally or via CI/CD into `public/build/`. Production hosting environments only need PHP 8.2+, MySQL/PostgreSQL, and standard web servers (Nginx/Apache).

```mermaid
flowchart TB
    subgraph Client ["🌐 Client Layer"]
        Browser["💻 Citizen / Staff Browser"]
        PWA["📱 Meter Reader PWA App"]
    end

    subgraph Server ["🏢 Server Hosting Environment (cPanel / VPS)"]
        Web["🛡️ Nginx / Apache Web Server (SSL Terminated)"]
        
        subgraph DocRoot ["📂 Document Root (/public_html -> /SWMS/public)"]
            Index["📄 index.php (Front Controller)"]
            Assets["📦 /build (Pre-bundled React JS/CSS Assets)"]
            Htaccess["⚙️ .htaccess (Apache Routing & CORS Rules)"]
        </Subgraph>

        subgraph Backend ["⚙️ Laravel 12 Application Core (/SWMS)"]
            PHP["🐘 PHP-FPM 8.2+ Worker Pool"]
            Config["📑 Cached Config / Routes / Views"]
            Logs["📝 /storage/logs/laravel.log"]
        end

        DB[(🗄️ MySQL 8 / PostgreSQL 16 Database)]
        Cron["⏰ Server Cron (Artisan Schedule Worker)"]
    end

    Browser & PWA <-->|HTTPS / REST API| Web
    Web --> Index & Assets & Htaccess
    Index <--> PHP
    PHP <--> Config & Logs
    PHP <--> DB
    Cron --> PHP
```

---

## 📋 Step-by-Step Deployment Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Admin as 👨‍💻 System DevOps / Admin
    participant Git as 📦 GitHub Repository
    participant Server as 🖥️ cPanel / VPS SSH
    participant PHP as 🐘 Composer / Artisan
    participant DB as 🗄️ MySQL / Postgres Server

    Admin->>Git: Push local build & code (public/build committed)
    Admin->>Server: SSH into hosting account or File Manager
    Server->>Git: git clone https://github.com/org/SWMS.git
    Server->>Server: Copy .env.example to .env & configure credentials
    
    Admin->>PHP: composer install --optimize-autoloader --no-dev
    PHP-->>Server: Vendor dependencies installed
    
    Admin->>PHP: php artisan key:generate
    Admin->>DB: php artisan migrate --force --seed
    DB-->>PHP: Database schema created & initial roles seeded
    
    Admin->>PHP: php artisan config:cache && route:cache && view:cache
    PHP-->>Server: Ultra-fast runtime caches generated
    
    Admin->>Server: Set directory permissions (775 on /storage and /bootstrap/cache)
    Admin->>Server: Point cPanel Document Root to /SWMS/public
    Server-->>Admin: ✅ SWMS Live on Production HTTPS Domain
```

---

## 🛠️ Step 1: Server Architecture & Document Root

To ensure application security, the Laravel core files (`app/`, `config/`, `.env`) **must remain outside** the public web root.

| Hosting Type | Document Root Path Configuration | Security Status |
| :--- | :--- | :---: |
| **cPanel Addon Domain** | `/home/username/SWMS/public` | 🟢 100% Secure |
| **cPanel Main Domain** | Symlink `/home/username/public_html` $\rightarrow$ `/home/username/SWMS/public` | 🟢 100% Secure |
| **Nginx VPS Server** | `root /var/www/SWMS/public;` | 🟢 100% Secure |

---

## ⚙️ Step 2: Environment Configuration (`.env`)

Configure your production environment variables. Never commit `.env` to source control.

```env
APP_NAME="SWMS"
APP_ENV=production
APP_KEY=base64:YOUR_GENERATED_KEY_HERE
APP_DEBUG=false
APP_URL=https://yourwaterutility.gov.np
APP_FRONTEND_URL=https://yourwaterutility.gov.np

LOG_CHANNEL=stack
LOG_LEVEL=error

# Database Configuration
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=username_swms_prod
DB_USERNAME=username_swms_user
DB_PASSWORD="StrongDatabasePassword123!"

# Mail SMTP Gateway (e.g., Google Workspace / Postmark / Amazon SES)
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=notifications@yourwaterutility.gov.np
MAIL_PASSWORD="your-app-specific-password"
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="notifications@yourwaterutility.gov.np"
MAIL_FROM_NAME="${APP_NAME} Automated System"
```

> [!IMPORTANT]
> **Production Safety Check:** Verify that `APP_DEBUG=false` is set. Leaving debug mode enabled in production exposes sensitive database credentials, API keys, and environment variables to the public upon error throw.

---

## 📦 Step 3: Composer & Artisan Optimization

Execute the following optimization commands via SSH terminal to prepare the application for high-concurrency traffic:

```bash
# 1. Install production PHP dependencies without development packages
composer install --optimize-autoloader --no-dev

# 2. Generate 256-bit AES application encryption key (if not already set)
php artisan key:generate --force

# 3. Run production database migrations and seed default administrative roles
php artisan migrate --force
php artisan db:seed --force

# 4. Compile and cache configurations, routes, and Blade templates into bytecode
php artisan config:clear && php artisan config:cache
php artisan route:clear && php artisan route:cache
php artisan view:clear && php artisan view:cache
php artisan event:cache
```

---

## 🔒 Step 4: Directory Permissions & Ownership

Laravel requires write access to specific cache and logging directories.

```bash
# Set base directory permissions
chmod -R 755 /home/username/SWMS

# Grant write permissions to web server worker for storage and cache
chmod -R 775 /home/username/SWMS/storage
chmod -R 775 /home/username/SWMS/bootstrap/cache

# If running on VPS with Nginx/Apache (Ubuntu/Debian)
chown -R www-data:www-data /home/username/SWMS/storage
chown -R www-data:www-data /home/username/SWMS/bootstrap/cache
```

---

## 🐘 Step 5: PHP Configuration & Required Extensions

Ensure your cPanel **MultiPHP Manager** or VPS `php.ini` has the following extensions enabled for PHP 8.2+:

| Extension | Operational Purpose | Mandatory? |
| :--- | :--- | :---: |
| `pdo_mysql` / `pdo_pgsql` | Relational database connection driver | 🔴 **Required** |
| `mbstring` | Multibyte string processing (English / Nepali character sets) | 🔴 **Required** |
| `openssl` | Cryptographic token generation (Laravel Sanctum) | 🔴 **Required** |
| `gd` / `exif` | Image processing and compression for dial photos | 🟡 Recommended |
| `bcmath` | Precision floating-point financial calculations (Tariffs/Slabs)| 🔴 **Required** |
| `curl` / `json` | Webhook communication with Esewa, Khalti, and Fonepay | 🔴 **Required** |
| `opcache` | PHP bytecode caching for 3x speed improvements | 🟢 Highly Recommended |

---

## ⏰ Step 6: Automated Background Tasks (Cron Setup)

To automatically evaluate overdue water bills, process scheduled email alerts, and execute database backups, add the Laravel Scheduler to your cPanel **Cron Jobs**:

```bash
# Run every minute (* * * * *)
* * * * * cd /home/username/SWMS && /usr/local/bin/php artisan schedule:run >> /dev/null 2>&1
```

---

## 🔍 Step 7: Verification & Troubleshooting Matrix

When encountering deployment anomalies, follow this structured diagnostic workflow:

```mermaid
flowchart TD
    Err["⚠️ Application Error Experienced"] --> Type{"❓ What is the Error Type?"}
    
    Type -- "HTTP 500 White Screen" --> LogCheck["📝 Inspect /storage/logs/laravel.log"]
    LogCheck --> PermCheck{"📂 Storage Folder Writeable?"}
    PermCheck -- "No (Permission Denied)" --> FixPerm["⚡ Run: chmod -R 775 storage bootstrap/cache"]
    PermCheck -- "Yes" --> KeyCheck{"🔑 APP_KEY Missing?"}
    KeyCheck -- "Yes" --> FixKey["⚡ Run: php artisan key:generate"]
    
    Type -- "Database Connection Failed" --> CredCheck["📑 Check DB_HOST, USERNAME & PASSWORD in .env"]
    CredCheck --> TestDB["⚡ Test via SSH: php artisan tinker -> DB::connection()->getPdo();"]
    
    Type -- "404 Not Found on API / Routes" --> RouteCheck["🔄 Clear Route Cache"]
    RouteCheck --> FixRoute["⚡ Run: php artisan route:clear && php artisan route:cache"]
    
    Type -- "Broken CSS / JS Assets" --> BuildCheck["📂 Verify /public/build/manifest.json exists"]
    BuildCheck --> Rebuild["⚡ Run locally: npm run build & re-upload /public/build"]
```

### Common Diagnostic Solutions

| Symptom / Error | Root Cause Analysis | Remediation Command / Action |
| :--- | :--- | :--- |
| **Blank White Screen (HTTP 500)** | Uncaught exception or permission failure on storage logs. | 1. Check `tail -n 50 storage/logs/laravel.log`<br>2. Run `chmod -R 775 storage bootstrap/cache` |
| **CORS Policy Blocked on Frontend** | `APP_URL` in `.env` does not match the exact HTTPS domain. | Update `APP_URL=https://yourdomain.com` and run `php artisan config:cache` |
| **401 Unauthenticated on Login** | Sanctum stateful domain mismatch or session driver error. | Verify `SESSION_DRIVER=cookie` or `file` and check `SANCTUM_STATEFUL_DOMAINS` in `.env` |
| **Assets Returning 404** | Document root points to project root instead of `/public`. | Change cPanel Document Root to `/home/username/SWMS/public` |

---
<div align="center">
  <p>Production Engineering Infrastructure Manual — Smart Water Management System</p>
</div>
