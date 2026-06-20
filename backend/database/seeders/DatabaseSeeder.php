<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Seed login users only.
        // To seed full demo data run: php artisan db:seed --class=FullDemoSeeder
        $this->call([
            UserCredentialSeeder::class,
            LocationSeeder::class,
            InventorySeeder::class,
        ]);
    }
}
