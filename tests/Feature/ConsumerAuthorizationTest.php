<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ConsumerAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_citizen_can_view_own_consumer_record(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $consumer = $this->createConsumer($user->email);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/consumers/' . $consumer->id)
            ->assertOk()
            ->assertJsonPath('data.id', $consumer->id);
    }

    public function test_citizen_cannot_view_another_consumer_by_sequential_id(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $this->createConsumer($user->email);
        $otherConsumer = $this->createConsumer('other@example.com');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/consumers/' . $otherConsumer->id)
            ->assertForbidden();
    }

    public function test_unauthenticated_consumer_access_returns_401(): void
    {
        $consumer = $this->createConsumer('consumer@example.com');

        $this->getJson('/api/consumers/' . $consumer->id)
            ->assertUnauthorized();
    }

    public function test_admin_can_view_another_consumers_record(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $consumer = $this->createConsumer('consumer@example.com');

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/consumers/' . $consumer->id)
            ->assertOk()
            ->assertJsonPath('data.id', $consumer->id);
    }

    public function test_citizen_consumer_list_is_scoped_to_authenticated_owner(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $ownConsumer = $this->createConsumer($user->email);
        $otherConsumer = $this->createConsumer('other@example.com');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/consumers')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $ownConsumer->id)
            ->assertJsonMissing(['id' => $otherConsumer->id]);
    }

    public function test_citizen_cannot_update_another_consumers_location(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $otherConsumer = $this->createConsumer('other@example.com');

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/consumers/' . $otherConsumer->id . '/location', [
                'latitude' => 27.7,
                'longitude' => 85.3,
            ])
            ->assertForbidden();
    }

    private function createConsumer(string $email): Consumer
    {
        return Consumer::create([
            'consumer_code' => 'CNS-' . strtoupper(substr(md5($email), 0, 8)),
            'name' => 'Test Consumer',
            'email' => $email,
        ]);
    }
}