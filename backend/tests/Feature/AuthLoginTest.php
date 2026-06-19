<?php

namespace Tests\Feature;

use Database\Seeders\UserCredentialSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeded_portal_users_can_login_and_receive_sanctum_tokens(): void
    {
        $this->seed(UserCredentialSeeder::class);

        $users = [
            ['email' => 'admin@swms.com', 'role' => 'super_admin'],
            ['email' => 'reader@swms.com', 'role' => 'meter_reader'],
            ['email' => 'consumer@swms.com', 'role' => 'citizen'],
        ];

        foreach ($users as $user) {
            $this->postJson('/api/auth/login', [
                'email' => $user['email'],
                'password' => 'password',
            ])
                ->assertOk()
                ->assertJsonPath('success', true)
                ->assertJsonPath('data.user.email', $user['email'])
                ->assertJsonPath('data.user.role', $user['role'])
                ->assertJsonStructure([
                    'data' => ['token'],
                ]);
        }
    }
}
