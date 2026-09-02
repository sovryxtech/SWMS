<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Billing\Models\Bill;
use App\Modules\Consumer\Models\Consumer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class BillAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_citizen_can_view_own_bill(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $consumer = $this->createConsumer($user->email);
        $bill = $this->createBill($consumer, $user);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/bills/' . $bill->id)
            ->assertOk()
            ->assertJsonPath('data.id', $bill->id);
    }

    public function test_citizen_cannot_view_another_consumers_bill_by_sequential_id(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $owner = $this->createConsumer($user->email);
        $otherConsumer = $this->createConsumer('other@example.com');
        $this->createBill($owner, $user);
        $otherBill = $this->createBill($otherConsumer, $user);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/bills/' . $otherBill->id)
            ->assertForbidden();
    }

    public function test_citizen_bill_list_does_not_expand_to_another_consumer(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $owner = $this->createConsumer($user->email);
        $otherConsumer = $this->createConsumer('other@example.com');
        $ownBill = $this->createBill($owner, $user);
        $otherBill = $this->createBill($otherConsumer, $user);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/bills?consumer_id=' . $otherConsumer->id)
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $ownBill->id)
            ->assertJsonMissing(['id' => $otherBill->id]);
    }

    public function test_missing_authentication_returns_401_for_bill_access(): void
    {
        $this->getJson('/api/bills/1')->assertUnauthorized();
    }

    public function test_admin_can_view_another_consumers_bill(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $consumer = $this->createConsumer('consumer@example.com');
        $bill = $this->createBill($consumer, $admin);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/bills/' . $bill->id)
            ->assertOk()
            ->assertJsonPath('data.id', $bill->id);
    }

    public function test_citizen_cannot_generate_a_bill_for_another_consumer(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $otherConsumer = $this->createConsumer('other@example.com');

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/bills/generate', [
                'consumer_id' => $otherConsumer->id,
                'billing_period_start' => '2026-09-01',
                'billing_period_end' => '2026-09-30',
                'due_date' => '2026-10-15',
            ])
            ->assertForbidden();
    }

    public function test_admin_consumer_bill_endpoint_returns_only_the_selected_consumers_bills(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $consumerA = $this->createConsumer('a@example.com');
        $consumerB = $this->createConsumer('b@example.com');
        $billA = $this->createBill($consumerA, $admin);
        $this->createBill($consumerB, $admin);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/consumers/' . $consumerA->id . '/bills')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $billA->id)
            ->assertJsonPath('data.0.consumer.id', $consumerA->id);
    }

    public function test_admin_consumer_bill_endpoint_returns_bills_for_consumer_b(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $consumerA = $this->createConsumer('a@example.com');
        $consumerB = $this->createConsumer('b@example.com');
        $this->createBill($consumerA, $admin);
        $billB = $this->createBill($consumerB, $admin);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/consumers/' . $consumerB->id . '/bills')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $billB->id)
            ->assertJsonPath('data.0.consumer.id', $consumerB->id);
    }

    public function test_citizen_cannot_fetch_another_consumers_bills_from_selected_consumer_endpoint(): void
    {
        $user = User::factory()->create(['role' => 'citizen']);
        $otherConsumer = $this->createConsumer('other@example.com');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/consumers/' . $otherConsumer->id . '/bills')
            ->assertForbidden();
    }

    public function test_selected_consumer_bill_endpoint_returns_404_for_unknown_consumer(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/consumers/999999/bills')
            ->assertNotFound();
    }

    private function createConsumer(string $email): Consumer
    {
        return Consumer::create([
            'consumer_code' => 'CNS-' . strtoupper(substr(md5($email), 0, 8)),
            'name' => 'Test Consumer',
            'email' => $email,
        ]);
    }

    private function createBill(Consumer $consumer, User $generatedBy): Bill
    {
        return Bill::create([
            'bill_number' => 'BILL-' . strtoupper(substr(md5($consumer->email . $consumer->id), 0, 10)),
            'consumer_id' => $consumer->id,
            'generated_by' => $generatedBy->id,
            'billing_period_start' => '2026-09-01',
            'billing_period_end' => '2026-09-30',
            'due_date' => '2026-10-15',
            'status' => 'unpaid',
        ]);
    }
}