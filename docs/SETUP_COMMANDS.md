# QR Payment Setup - Command Reference

Quick command reference for setting up the QR payment feature.

## 🚀 Quick Setup (Copy & Paste)

```bash
# 1. Run migration
php artisan migrate

# 2. Install frontend dependencies
npm install

# 3. Build frontend
npm run build

# 4. Clear caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan optimize
```

## 📦 Generate QR for Existing Bills

```bash
# Start tinker
php artisan tinker

# Then paste this code:
use App\Modules\Billing\Models\Bill;

Bill::whereNull('qr_token')
    ->whereIn('status', ['unpaid', 'partial', 'overdue'])
    ->chunk(100, function ($bills) {
        foreach ($bills as $bill) {
            $bill->generateQrToken();
            echo "✓ Generated QR for Bill #{$bill->bill_number}\n";
        }
    });

# Exit tinker
exit
```

## 🧪 Testing Commands

```bash
# Run all tests
php artisan test

# Run specific test
php artisan test --filter=QRPaymentTest

# Run with coverage
php artisan test --coverage

# Test API endpoints with curl
curl -X GET http://localhost:8000/api/qr-payment/bill/{token}
```

## 🔍 Verification Queries

```sql
-- Check if migration ran
SELECT * FROM migrations WHERE migration LIKE '%qr%';

-- Check bills with QR codes
SELECT COUNT(*) as total_bills_with_qr FROM bills WHERE qr_token IS NOT NULL;

-- Check pending QR payments
SELECT COUNT(*) as pending_payments FROM payments WHERE payment_status = 'pending';

-- Find expired QR codes
SELECT bill_number, qr_expires_at FROM bills 
WHERE qr_token IS NOT NULL AND qr_expires_at < NOW() AND status != 'paid';
```

## 🛠️ Development Commands

```bash
# Start development server (backend)
php artisan serve

# Start frontend dev server
npm run dev

# Watch for file changes
npm run dev

# Run in background
nohup php artisan serve > /dev/null 2>&1 &
```

## 🔐 Production Commands

```bash
# Optimize for production
composer install --optimize-autoloader --no-dev
npm run build
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Set permissions
chmod -R 755 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

# Restart services
sudo systemctl restart php8.1-fpm
sudo systemctl restart nginx
```

## 📊 Monitoring Commands

```bash
# Watch Laravel logs
tail -f storage/logs/laravel.log

# Watch payment logs (if configured)
tail -f storage/logs/payments.log

# Check QR payment activity
tail -f storage/logs/laravel.log | grep -i 'qr.*payment'

# Monitor MySQL slow queries
sudo tail -f /var/log/mysql/slow-query.log
```

## 🗑️ Cleanup Commands (If Needed)

```bash
# Remove QR tokens from all bills
php artisan tinker
Bill::whereNotNull('qr_token')->update(['qr_token' => null, 'qr_expires_at' => null]);

# Delete all pending payments
php artisan tinker
Payment::where('payment_status', 'pending')->delete();

# Rollback migration (WARNING: Destructive)
php artisan migrate:rollback --step=1
```

## 📝 Quick Database Checks

```bash
# Check database connection
php artisan db:show

# Check bills table structure
php artisan db:table bills

# Run specific migration
php artisan migrate --path=/database/migrations/2026_08_16_000001_add_qr_fields_to_bills_table.php

# Check migration status
php artisan migrate:status
```

## 🔄 Update Commands

```bash
# Pull latest changes
git pull origin main

# Update dependencies
composer update
npm install

# Re-run migrations
php artisan migrate

# Rebuild assets
npm run build

# Clear all caches
php artisan optimize:clear
php artisan optimize
```

## 🐛 Debugging Commands

```bash
# Enable debug mode (NEVER in production!)
php artisan down
# Edit .env: APP_DEBUG=true
php artisan up

# Clear all application caches
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Generate IDE helper (for development)
php artisan ide-helper:generate
php artisan ide-helper:models

# Check for common issues
php artisan route:list | grep qr-payment
php artisan config:show app.url
```

## 📱 Frontend Commands

```bash
# Check if qrcode.react is installed
npm list qrcode.react

# Reinstall all dependencies
rm -rf node_modules package-lock.json
npm install

# Build for production
npm run build

# Analyze bundle size
npm run build -- --analyze
```

## 🔐 Security Commands

```bash
# Generate new app key (CAUTION!)
php artisan key:generate

# Clear sensitive caches
php artisan config:clear
php artisan cache:clear

# Run security checks
composer audit

# Update vulnerable packages
composer update --with-dependencies
```

## 📈 Performance Commands

```bash
# Cache everything
php artisan optimize

# Queue work
php artisan queue:work

# Check queue status
php artisan queue:listen

# Restart queue workers
php artisan queue:restart
```

## 🔄 Backup Commands (Before Major Changes)

```bash
# Backup database
mysqldump -u username -p database_name > backup_$(date +%Y%m%d).sql

# Backup files
tar -czf backup_$(date +%Y%m%d).tar.gz /path/to/SWMS

# Restore database
mysql -u username -p database_name < backup_20260101.sql
```

## 📋 Environment Setup

```bash
# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Link storage
php artisan storage:link

# Create symbolic link for public storage
ln -s /path/to/storage/app/public /path/to/public/storage
```

## ✅ Post-Installation Verification

```bash
# Verify routes are registered
php artisan route:list | grep qr

# Should show:
# GET|HEAD  api/qr-payment/bill/{qrToken}
# POST      api/qr-payment/auto-login/{qrToken}
# POST      api/qr-payment/pay/{qrToken}
# POST      api/bills/{bill}/qr-generate
# GET|HEAD  api/bills/{bill}/qr-code

# Verify migration
php artisan migrate:status | grep qr

# Should show:
# Ran  2026_08_16_000001_add_qr_fields_to_bills_table

# Test a QR generation
php artisan tinker
$bill = App\Modules\Billing\Models\Bill::first();
$token = $bill->generateQrToken();
echo "QR URL: " . $bill->getQrPaymentUrl() . "\n";
exit
```

## 🎯 One-Command Full Setup

```bash
# Complete setup in one command (copy entire block)
php artisan migrate && \
npm install && \
npm run build && \
php artisan config:clear && \
php artisan cache:clear && \
php artisan route:clear && \
php artisan optimize && \
echo "✓ QR Payment feature setup complete!"
```

## 🚨 Emergency Rollback

```bash
# If something goes wrong, rollback everything:
php artisan migrate:rollback --step=1 && \
php artisan config:clear && \
php artisan cache:clear && \
echo "✓ Rolled back QR payment feature"
```

---

**Note:** Replace placeholders like `{token}`, `username`, `database_name` with actual values when running commands.
