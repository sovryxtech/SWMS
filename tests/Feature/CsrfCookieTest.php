<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class TestCsrfMiddleware extends \Illuminate\Foundation\Http\Middleware\ValidateCsrfToken
{
    protected function runningUnitTests()
    {
        return false;
    }
}

class CsrfCookieTest extends TestCase
{
    use RefreshDatabase;

    public function test_csrf_cookie_is_httponly_secure_and_samesite_in_production_configuration(): void
    {
        config([
            'app.env' => 'production',
            'session.secure' => true,
            'session.http_only' => true,
            'session.same_site' => 'lax',
        ]);

        $response = $this->get('/sanctum/csrf-cookie');
        $csrfCookie = $response->getCookie('XSRF-TOKEN', false);

        $this->assertNotNull($csrfCookie);
        $this->assertTrue($csrfCookie->isHttpOnly());
        $this->assertTrue($csrfCookie->isSecure());
        $this->assertSame('lax', $csrfCookie->getSameSite());
    }

    public function test_web_state_changing_request_still_requires_csrf_token(): void
    {
        Route::post('/csrf-test', fn () => response()->json(['ok' => true]))
            ->middleware([
                'web',
                TestCsrfMiddleware::class,
            ]);

        $this->post('/csrf-test')->assertStatus(419);
    }
}