# cPanel Deployment Guide for SWMS

## Prerequisites
- cPanel hosting account with PHP 8.2+ support
- MySQL database access
- SSH access (optional but recommended)
- Domain pointed to your hosting

## Step 1: Prepare cPanel Database

1. Login to cPanel
2. Go to **MySQL Databases**
3. Create a new database: `YOUR_USERNAME_swms`
4. Create a new user: `YOUR_USERNAME_swms`
5. Set a strong password
6. Add user to database with **ALL PRIVILEGES**
7. Note down these credentials

## Step 2: Upload Files to Server

### Option A: Using Git (Recommended - Requires SSH)
```bash
# SSH into your server
ssh YOUR_USERNAME@YOUR_DOMAIN.com

# Navigate to home directory
cd ~

# Clone repository
git clone https://github.com/YOUR_USERNAME/SWMS.git
cd SWMS

# Pull latest changes
git pull origin main
```

### Option B: Using File Manager / FTP
1. Download repository as ZIP
2. Upload to your cPanel home directory (NOT public_html)
3. Extract the files

## Step 3: Configure Environment

1. Copy `.env.cpanel` to `.env`:
```bash
cp .env.cpanel .env
```

2. Edit `.env` file and update:
```env
APP_URL=https://yourdomain.com
DB_DATABASE=YOUR_CPANEL_USERNAME_swms
DB_USERNAME=YOUR_CPANEL_USERNAME_swms
DB_PASSWORD=YOUR_DATABASE_PASSWORD
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD="your-app-password"
MAIL_FROM_ADDRESS="your-email@gmail.com"
```

## Step 4: Install Dependencies

```bash
# Navigate to project directory
cd ~/SWMS

# Install Composer dependencies (cPanel usually has composer)
composer install --optimize-autoloader --no-dev

# If composer not available, download composer.phar
php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
php composer-setup.php
php composer.phar install --optimize-autoloader --no-dev
```

## Step 5: Laravel Configuration

```bash
# Generate application key
php artisan key:generate

# Run migrations
php artisan migrate --force

# Seed database (optional - creates default data)
php artisan db:seed --force

# Cache configuration for performance
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

## Step 6: Set Up Public Directory

### Option A: Using Subdomain or Addon Domain
1. In cPanel, go to **Domains** or **Addon Domains**
2. Add your domain
3. Set Document Root to: `/home/YOUR_USERNAME/SWMS/public`

### Option B: Using Main Domain (public_html)
```bash
# Backup existing public_html
mv ~/public_html ~/public_html_backup

# Create symlink to SWMS public directory
ln -s ~/SWMS/public ~/public_html

# OR copy contents
cp -r ~/SWMS/public/* ~/public_html/
```

## Step 7: Set File Permissions

```bash
# Set proper permissions
cd ~/SWMS

# Storage and cache directories
chmod -R 775 storage bootstrap/cache
chmod -R 775 storage/logs
chmod -R 775 storage/framework/sessions
chmod -R 775 storage/framework/views
chmod -R 775 storage/framework/cache

# If using www-data or apache user
chgrp -R www-data storage bootstrap/cache
# OR
chgrp -R nobody storage bootstrap/cache
```

## Step 8: Verify .htaccess

Check `public/.htaccess` file exists with this content:
```apache
<IfModule mod_rewrite.c>
    <IfModule mod_negotiation.c>
        Options -MultiViews -Indexes
    </IfModule>

    RewriteEngine On

    # Handle Authorization Header
    RewriteCond %{HTTP:Authorization} .
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]

    # Redirect Trailing Slashes If Not A Folder...
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_URI} (.+)/$
    RewriteRule ^ %1 [L,R=301]

    # Send Requests To Front Controller...
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>
```

## Step 9: PHP Configuration

In cPanel, go to **Select PHP Version** or **MultiPHP Manager** and ensure:
- PHP Version: 8.2 or higher
- Extensions enabled:
  - ✓ pdo_mysql
  - ✓ mbstring
  - ✓ openssl
  - ✓ tokenizer
  - ✓ json
  - ✓ curl
  - ✓ zip
  - ✓ gd
  - ✓ fileinfo

## Step 10: Test Application

1. Visit your domain: `https://yourdomain.com`
2. You should see the SWMS login page
3. Test login with default credentials (if seeded)

## Troubleshooting

### Blank Page / White Screen
```bash
# Check Laravel logs
tail -f ~/SWMS/storage/logs/laravel.log

# Clear all caches
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Re-cache
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### 500 Internal Server Error
1. Check `.env` file exists and has correct values
2. Check `APP_KEY` is generated
3. Check storage permissions (775)
4. Check error logs in cPanel Error Log viewer

### Assets Not Loading (CSS/JS)
1. Verify `public/build/` directory exists with files
2. Check `APP_URL` in `.env` matches your domain
3. Clear browser cache
4. Check `public/build/manifest.json` exists

### Database Connection Error
1. Verify database credentials in `.env`
2. Test connection:
```bash
php artisan tinker
>>> DB::connection()->getPdo();
```

### Service Worker Issues
1. Unregister old service workers in browser DevTools
2. Clear browser cache completely
3. Visit site in incognito/private mode

## Performance Optimization (Optional)

```bash
# Enable OPcache in cPanel PHP settings

# Install opcache
# (Usually pre-installed on cPanel)

# Optimize autoloader
composer dump-autoload --optimize --no-dev

# Cache everything
php artisan optimize

# Enable queue worker (if cPanel supports cron jobs)
# Add to cron: * * * * * cd /home/USERNAME/SWMS && php artisan schedule:run >> /dev/null 2>&1
```

## Security Checklist

- ✓ `APP_DEBUG=false` in production
- ✓ `APP_ENV=production`
- ✓ Strong `APP_KEY` generated
- ✓ Database credentials secure
- ✓ `.env` file NOT publicly accessible (should be outside public_html)
- ✓ Storage permissions correct (775, not 777)
- ✓ SSL certificate installed (HTTPS)

## Updating the Application

```bash
# SSH into server
cd ~/SWMS

# Pull latest changes
git pull origin main

# Update dependencies (if needed)
composer install --optimize-autoloader --no-dev

# Run new migrations
php artisan migrate --force

# Clear and rebuild cache
php artisan config:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

## Support

For issues, check:
1. Laravel logs: `storage/logs/laravel.log`
2. cPanel error logs
3. Browser console (F12)
4. Network tab in DevTools

## Important Notes

- **No npm/node needed on server** - Frontend assets are pre-built in `public/build/`
- **Database migrations** - Always backup before running migrations
- **Service worker** - Will cache assets for offline use
- **Email** - Configure SMTP properly for email notifications
- **Cron jobs** - Set up for scheduled tasks if needed
