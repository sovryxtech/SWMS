<?php

namespace App\Providers;

use App\Modules\Billing\Models\Bill;
use App\Modules\Consumer\Models\Consumer;
use App\Policies\BillPolicy;
use App\Policies\ConsumerPolicy;
use Illuminate\Support\Facades\Gate;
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
        Gate::policy(Bill::class, BillPolicy::class);
        Gate::policy(Consumer::class, ConsumerPolicy::class);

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
