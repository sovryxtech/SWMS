<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Database\Schema\Blueprint;
use App\Helpers\NepaliDate;
use App\Helpers\NepaliNumber;
use App\Helpers\Localization;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Bind helpers as singletons so they are available via app()
        $this->app->singleton('nepali.date', fn () => new NepaliDate());
        $this->app->singleton('nepali.number', fn () => new NepaliNumber());
        $this->app->singleton('localization', fn () => new Localization());
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Ensure every MySQL connection uses utf8mb4
        \Illuminate\Support\Facades\DB::statement("SET NAMES 'utf8mb4' COLLATE 'utf8mb4_unicode_ci'");

        // Rewrite XSRF-TOKEN cookie with HttpOnly before it's sent to the client
        $this->app['events']->listen(\Illuminate\Foundation\Http\Events\RequestHandled::class, function ($event) {
            foreach ($event->response->headers->getCookies() as $cookie) {
                if ($cookie->getName() === 'XSRF-TOKEN') {
                    $event->response->headers->setCookie(new \Symfony\Component\HttpFoundation\Cookie(
                        'XSRF-TOKEN',
                        $cookie->getValue(),
                        $cookie->getExpiresTime(),
                        $cookie->getPath(),
                        $cookie->getDomain(),
                        $cookie->isSecure(),
                        true,
                        false,
                        $cookie->getSameSite(),
                    ));
                }
            }
        });
    }
}
