<?php

namespace Tests\Feature;

use App\Models\User;
use App\Mail\SetPasswordMail;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Arr;
use Tests\TestCase;

class PasswordSetupTokenTest extends TestCase
{
    use RefreshDatabase;

    public function test_valid_token_is_accepted_for_the_correct_user(): void
    {
        $user = User::factory()->create();
        $token = $this->storeToken($user, 'valid-token');

        $this->postJson('/api/auth/verify-reset-token', [
            'email' => $user->email,
            'token' => $token,
        ])->assertOk()->assertJsonPath('data', null);
    }

    public function test_invalid_token_is_rejected_without_exposing_token_data(): void
    {
        $user = User::factory()->create();
        $this->storeToken($user, 'valid-token');

        $this->postJson('/api/auth/verify-reset-token', [
            'email' => $user->email,
            'token' => 'wrong-token',
        ])->assertStatus(400)
            ->assertJsonMissing(['token' => 'valid-token']);
    }

    public function test_missing_token_is_rejected_by_validation(): void
    {
        $this->postJson('/api/auth/verify-reset-token', [
            'email' => 'user@example.com',
        ])->assertStatus(422);
    }

    public function test_expired_token_is_rejected_and_removed(): void
    {
        $user = User::factory()->create();
        $token = $this->storeToken($user, 'expired-token', now()->subMinutes(61));

        $this->postJson('/api/auth/verify-reset-token', [
            'email' => $user->email,
            'token' => $token,
        ])->assertStatus(400);

        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $user->email]);
    }

    public function test_used_token_cannot_be_reused(): void
    {
        $user = User::factory()->create();
        $token = $this->storeToken($user, 'one-time-token');
        $payload = [
            'email' => $user->email,
            'token' => $token,
            'password' => 'NewPassword1',
            'password_confirmation' => 'NewPassword1',
        ];

        $this->postJson('/api/auth/reset-password', $payload)->assertOk();
        $this->postJson('/api/auth/verify-reset-token', Arr::only($payload, ['email', 'token']))
            ->assertStatus(400);
        $this->assertTrue(Hash::check('NewPassword1', $user->fresh()->password));
    }

    public function test_token_cannot_be_used_with_another_users_email(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $token = $this->storeToken($owner, 'owner-token');

        $this->postJson('/api/auth/verify-reset-token', [
            'email' => $otherUser->email,
            'token' => $token,
        ])->assertStatus(400);
    }

    public function test_password_setup_mail_points_to_the_spa_route(): void
    {
        config(['app.frontend_url' => 'http://localhost:5173']);
        $user = User::factory()->create();

        $html = (new SetPasswordMail($user, 'mail-token'))->render();

        $this->assertStringContainsString(
            'http://localhost:5173/reset-password?token=mail-token&email=' . urlencode($user->email),
            $html,
        );
    }

    private function storeToken(User $user, string $plainToken, ?Carbon $createdAt = null): string
    {
        DB::table('password_reset_tokens')->insert([
            'email' => $user->email,
            'token' => Hash::make($plainToken),
            'created_at' => ($createdAt ?? now())->toDateTimeString(),
        ]);

        return $plainToken;
    }
}