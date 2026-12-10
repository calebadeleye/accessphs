<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Invoice;
use Illuminate\Database\Seeder;

/** Local-only test invoices matching the website's documented test numbers. Never run in production. */
class DemoBillingSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            return;
        }
        $client = Client::updateOrCreate(['name' => 'Grace Specialist Hospital'], ['billing_email' => 'billing@example.test', 'contact_name' => 'Accounts']);
        $base = ['client_id' => $client->id, 'description' => 'AccessEMR Platform subscription, Q1 2027 (120 beds)', 'currency' => 'NGN', 'amount_minor' => 185000000, 'issued_at' => '2026-11-15'];
        $rows = [
            'INV-TEST-OPEN' => ['status' => 'open', 'due_at' => now()->addDays(20), 'pay_by' => now()->addDays(50)],
            'INV-TEST-PAID' => ['status' => 'paid', 'due_at' => '2026-12-31', 'amount_paid_minor' => 185000000, 'paid_at' => '2026-11-30 10:12:00'],
            'INV-TEST-VOID' => ['status' => 'void', 'due_at' => '2026-12-31', 'voided_at' => now(), 'void_reason' => 'Replaced'],
            'INV-TEST-EXPIRED' => ['status' => 'open', 'due_at' => '2026-09-01', 'pay_by' => '2026-10-01'],
        ];
        foreach ($rows as $ref => $row) {
            Invoice::updateOrCreate(['reference' => $ref], [...$base, ...$row]);
        }
    }
}
