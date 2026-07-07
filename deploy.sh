#!/bin/bash

# SWMS cPanel Deployment Script
# Run this script on your server after uploading files

echo "=========================================="
echo "SWMS Deployment Script"
echo "=========================================="

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please copy .env.cpanel to .env and configure it first:"
    echo "  cp .env.cpanel .env"
    echo "  nano .env  # Edit with your settings"
    exit 1
fi

echo "✓ .env file found"

# Check if composer is available
if ! command -v composer &> /dev/null; then
    echo "⚠️  Composer not found, checking for composer.phar..."
    if [ ! -f composer.phar ]; then
        echo "📥 Downloading Composer..."
        php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
        php composer-setup.php
        rm composer-setup.php
    fi
    COMPOSER="php composer.phar"
else
    COMPOSER="composer"
fi

echo "✓ Composer available"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
$COMPOSER install --optimize-autoloader --no-dev

# Generate app key if not set
if grep -q "APP_KEY=$" .env; then
    echo ""
    echo "🔑 Generating application key..."
    php artisan key:generate --force
else
    echo "✓ Application key already set"
fi

# Run migrations
echo ""
echo "🗄️  Running database migrations..."
read -p "Run migrations? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    php artisan migrate --force
    echo "✓ Migrations completed"
    
    # Ask about seeding
    read -p "Seed database with default data? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        php artisan db:seed --force
        echo "✓ Database seeded"
    fi
fi

# Set permissions
echo ""
echo "🔒 Setting permissions..."
chmod -R 775 storage bootstrap/cache
echo "✓ Permissions set"

# Clear and cache config
echo ""
echo "🧹 Clearing old cache..."
php artisan config:clear
php artisan route:clear
php artisan view:clear
php artisan cache:clear

echo ""
echo "⚡ Building cache for production..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo ""
echo "=========================================="
echo "✅ Deployment completed successfully!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Point your domain to the 'public' directory"
echo "2. Verify .htaccess exists in public directory"
echo "3. Test your application at your domain"
echo "4. Check logs if you encounter errors:"
echo "   tail -f storage/logs/laravel.log"
echo ""
echo "Default login credentials (if seeded):"
echo "  Admin: admin@swms.com / password123"
echo "  Employee: employee@swms.com / password123"
echo "  Consumer: consumer@swms.com / password123"
echo ""
echo "⚠️  Remember to change default passwords!"
echo "=========================================="
