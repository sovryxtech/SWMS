<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('organization_id')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('consumer_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('type', 100);
            $table->string('channel', 50)->default('in_app');
            $table->string('subject', 255);
            $table->text('message');
            $table->json('data')->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index('user_id');
            $table->index('consumer_id');
            $table->index('type');
            $table->index('is_read');
            $table->index('organization_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
