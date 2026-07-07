# SWMS Production Deployment Guide (cPanel)

This guide explains how to deploy the SWMS Laravel + React application on a cPanel hosting environment **without npm/node**.

## Prerequisites

- cPanel hosting with PHP 8.2+ and MySQL
- SSH/Terminal access (optional but recommended)
- Git installed on server
- Composer installed on server

---

## Step 1: Server Setup

### 1.1 Point Document Root to `public/`

In cPanel:
1. Go to **Domains** → Select your domain
2. Set **Document Root** to: `/home/username/public_html/SWMS/public`
3. Save changes

### 1.2 Create MySQL Database

In cPanel → **MySQL Databases**:
1. Create a new database (e.g., `username_swms`)
2. Create a database user (e.g., `username_swmsuser`)
3. Add user to database with **ALL PRIVILEGES**
4. Note down: database name, username, and password

---

## Step 2: Deploy Code

### Option A: Using Git (Recommended)

```bash
cd /home/username/public_html
git clone https://github.com/yourusername/SWMS.git
cd SWMS
git checkout main
```

### Option B: Upload via cPanel File Manager

1. Download the repository as ZIP from GitHub
2. Upload to `/home/username/public_html/`
3. Extract the ZIP file
4. Rename folder to `SWMS`

---

## Step 3: Configure Environment

### 3.1 Create `.env` File

```bash
cd /home/username/public_html/SWMS
cp .env.example .env
nano .env  # or edit via cPanel File Manager
```

### 3.2 Update `.env` Configuration

```env
APP_NAME="SWMS"
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=https://yourdomain.com

LOG_LEVEL=error

# Database (use your cPanel MySQL credentials)
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=username_swms
DB_USERNAME=username_swmsuser
DB_PASSWORD=your_database_password

# Email (Gmail SMTP)
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD="your-gmail-app-password"
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="your-email@gmail.com"
MAIL_FROM_NAME="${APP_NAME}"

APP_FRONTEND_URL=https://yourdomain.com
```

**Important Notes:**
- Set `APP_DEBUG=false` for production
- Use strong database password
- For Gmail: Use [App Password](https://myaccount.google.com/apppasswords), not regular password

---

## Step 4: Install Dependencies

```bash
cd /home/username/public_html/SWMS

# Install PHP dependencies
composer install --optimize-autoloader --no-dev

# Generate application key
php artisan key:generate

# Clear and cache config
php artisan config:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## Step 5: Set Permissions

```bash
# Set correct permissions
chmod -R 755 storage bootstrap/cache
chmod -R 775 storage
chmod -R 775 bootstrap/cache

# If using CLI
chown -R username:username storage bootstrap/cache
```

Or via cPanel File Manager:
1. Right-click `storage` folder → Permissions → Set to **755**
2. Right-click `bootstrap/cache` folder → Permissions → Set to **755**

---

## Step 6: Run Database Migrations

```bash
php artisan migrate --force

# Seed initial data (optional)
php artisan db:seed --force
```

**Note:** The `--force` flag is required in production environment.

---

## Step 7: Verify Deployment

1. Visit your domain: `https://yourdomain.com`
2. You should see the SWMS login page
3. Check browser console for any errors

### Default Login Credentials (after seeding):

- **Super Admin:**
  - Email: `superadmin@swms.com`
  - Password: `password`

- **Admin:**
  - Email: `admin@swms.com`
  - Password: `password`

**⚠️ Change these passwords immediately after first login!**

---

## Step 8: SSL Certificate (HTTPS)

In cPanel → **SSL/TLS Status**:
1. Enable AutoSSL or install Let's Encrypt certificate
2. Update `.env` file: `APP_URL=https://yourdomain.com`
3. Run: `php artisan config:cache`

---

## Troubleshooting

### Blank Page / White Screen

**Check Laravel logs:**
```bash
tail -f storage/logs/laravel.log
```

**Common fixes:**
1. Verify `.env` file exists and is configured correctly
2. Run: `php artisan config:clear && php artisan cache:clear`
3. Check file permissions on `storage/` and `bootstrap/cache/`
4. Verify document root points to `public/` directory

### 500 Internal Server Error

1. Enable debug mode temporarily: `APP_DEBUG=true` in `.env`
2. Visit site to see detailed error
3. Check server error logs in cPanel
4. Remember to set `APP_DEBUG=false` after fixing

### Database Connection Error

1. Verify MySQL credentials in `.env`
2. Test database connection:
```bash
php artisan tinker
DB::connection()->getPdo();
```

### Assets Not Loading (CSS/JS)

1. Verify `public/build/` directory exists with assets
2. Check `public/build/manifest.json` exists
3. Clear Laravel cache: `php artisan cache:clear`
4. Clear browser cache

### Service Worker Errors (localhost:5173)

- These errors are fixed in the latest version
- Clear browser cache and hard refresh (Ctrl+Shift+R)
- Unregister old service worker in browser DevTools

---

## Updating Deployment

When you push updates to GitHub:

```bash
cd /home/username/public_html/SWMS

# Pull latest code
git pull origin main

# Update dependencies (if composer.json changed)
composer install --optimize-autoloader --no-dev

# Run new migrations (if any)
php artisan migrate --force

# Clear and rebuild cache
php artisan config:clear
php artisan cache:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## Performance Optimization

### Enable OPcache (in cPanel)

1. Go to **Select PHP Version**
2. Click **Options**
3. Enable `opcache`

### Optimize Autoloader

```bash
composer install --optimize-autoloader --no-dev
```

### Cache Everything

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache
```

---

## Security Checklist

- [ ] Set `APP_DEBUG=false` in production
- [ ] Use strong `APP_KEY` (generated via `php artisan key:generate`)
- [ ] Use strong database password
- [ ] Change default admin passwords
- [ ] Enable SSL/HTTPS
- [ ] Set proper file permissions (755 for directories, 644 for files)
- [ ] Keep Laravel and dependencies updated
- [ ] Monitor `storage/logs/laravel.log` regularly

---

## Important Files

- `.env` - Environment configuration (never commit to git)
- `public/` - Document root (point domain here)
- `public/build/` - Pre-built frontend assets (committed to git)
- `storage/logs/` - Application logs
- `public/.htaccess` - URL rewriting rules

---

## Support

For issues or questions:
- Check Laravel logs: `storage/logs/laravel.log`
- Check server error logs in cPanel
- Contact your hosting provider for server-specific issues

---

**Note:** This deployment does NOT require npm/node on the server because frontend assets are pre-built locally and committed to the repository in `public/build/`.
