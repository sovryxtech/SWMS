<?php

namespace Tests\Feature;

use App\Modules\Consumer\Models\ConsumerDocument;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ConsumerRegistrationDocumentsTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_rejects_missing_photo(): void
    {
        $response = $this->post('/api/register-consumer', $this->payload([
            'profile_photo' => null,
        ]));

        $response->assertStatus(422);
        $this->assertDatabaseCount('consumers', 0);
    }

    public function test_registration_rejects_missing_citizenship_document(): void
    {
        $response = $this->post('/api/register-consumer', $this->payload([
            'document_types' => ['NID', 'Other'],
        ]));

        $response->assertStatus(422);
        $this->assertDatabaseCount('consumers', 0);
    }

    public function test_registration_rejects_when_both_required_documents_are_missing(): void
    {
        $response = $this->post('/api/register-consumer', $this->payload([
            'profile_photo' => null,
            'documents' => [],
            'document_types' => [],
        ]));

        $response->assertStatus(422);
        $this->assertDatabaseCount('consumers', 0);
    }

    public function test_registration_accepts_valid_photo_and_citizenship_document(): void
    {
        Storage::fake('local');

        $response = $this->post('/api/register-consumer', $this->payload());

        $response->assertStatus(201);
        $this->assertDatabaseHas('consumers', ['email' => 'new-user@example.com']);
        $this->assertDatabaseHas('consumer_documents', ['document_type' => 'Citizenship']);

        $document = ConsumerDocument::firstOrFail();
        Storage::disk('local')->assertExists($document->file_path);
        $this->assertFalse(Storage::disk('public')->exists($document->file_path));
    }

    public function test_registration_rejects_invalid_document_type(): void
    {
        $response = $this->post('/api/register-consumer', $this->payload([
            'documents' => [UploadedFile::fake()->create('malware.exe', 10, 'application/x-msdownload'), UploadedFile::fake()->create('other.pdf', 10, 'application/pdf')],
            'document_types' => ['Citizenship', 'Other'],
        ]));

        $response->assertStatus(422);
        $this->assertDatabaseCount('consumers', 0);
    }

    public function test_registration_rejects_oversized_photo(): void
    {
        $response = $this->post('/api/register-consumer', $this->payload([
            'profile_photo' => $this->photoFile(true),
        ]));

        $response->assertStatus(422);
        $this->assertDatabaseCount('consumers', 0);
    }

    public function test_registration_rejects_alphabetic_citizenship_number(): void
    {
        $response = $this->post('/api/register-consumer', $this->payload([
            'citizenship_number' => '12345A789',
        ]));

        $response->assertStatus(422);
        $this->assertDatabaseCount('consumers', 0);
    }

    public function test_registration_rejects_punctuation_in_citizenship_number(): void
    {
        $response = $this->post('/api/register-consumer', $this->payload([
            'citizenship_number' => '123-456789',
        ]));

        $response->assertStatus(422);
        $this->assertDatabaseCount('consumers', 0);
    }

    public function test_registration_preserves_leading_zeros_in_citizenship_number(): void
    {
        $citizenshipNumber = '00123456789';

        $response = $this->post('/api/register-consumer', $this->payload([
            'citizenship_number' => $citizenshipNumber,
        ]));

        $response->assertStatus(201);
        $this->assertDatabaseHas('consumers', [
            'email' => 'new-user@example.com',
            'citizenship_number' => $citizenshipNumber,
        ]);
    }

    public function test_registration_accepts_citizenship_number_at_existing_50_digit_limit(): void
    {
        $citizenshipNumber = str_repeat('9', 50);

        $response = $this->post('/api/register-consumer', $this->payload([
            'citizenship_number' => $citizenshipNumber,
        ]));

        $response->assertStatus(201);
        $this->assertDatabaseHas('consumers', [
            'email' => 'new-user@example.com',
            'citizenship_number' => $citizenshipNumber,
        ]);
    }

    public function test_registration_rejects_citizenship_number_over_existing_50_digit_limit(): void
    {
        $response = $this->post('/api/register-consumer', $this->payload([
            'citizenship_number' => str_repeat('9', 51),
        ]));

        $response->assertStatus(422);
        $this->assertDatabaseCount('consumers', 0);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'New Consumer',
            'email' => 'new-user@example.com',
            'phone' => '9800000000',
            'father_name' => 'Parent Name',
            'citizenship_number' => '123456789',
            'address' => 'Test Address',
            'connection_type' => 'domestic',
            'connection_date' => now()->toDateString(),
            'latitude' => '27.7172',
            'longitude' => '85.3240',
            'province_id' => 1,
            'district_id' => 1,
            'palika_id' => 1,
            'ward_id' => 1,
            'area_name' => 'Test Area',
            'profile_photo' => $this->photoFile(),
            'documents' => [
                UploadedFile::fake()->create('citizenship.pdf', 100, 'application/pdf'),
                UploadedFile::fake()->create('other.pdf', 100, 'application/pdf'),
            ],
            'document_types' => ['Citizenship', 'Other'],
        ], $overrides);
    }

    private function photoFile(bool $oversized = false): UploadedFile
    {
        $jpeg = base64_decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/AX//xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/AX//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAY/Al//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/IV//2gAMAwEAAgADAAAAEP/EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQMBAT8QH//EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQIBAT8QH//EABQQAQAAAAAAAAAAAAAAAAAAABD/2gAIAQEAAT8QH//Z');
        if ($oversized) {
            $jpeg .= str_repeat('x', 5121 * 1024);
        }

        return UploadedFile::fake()->createWithContent('photo.jpg', $jpeg);
    }
}