<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('bills', function (Blueprint $table) {
            $table->string('qr_token', 64)->nullable()->unique()->after('notes');
            $table->timestamp('qr_expires_at')->nullable()->after('qr_token');
            $table->index('qr_token');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bills', function (Blueprint $table) {
            $table->dropIndex(['qr_token']);
            $table->dropColumn(['qr_token', 'qr_expires_at']);
        });
    }
};
