<?php

namespace App\Services;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/** Thin Paystack client: initialise a checkout, verify a transaction, check webhook signatures. */
class Paystack
{
    public function configured(): bool
    {
        return (bool) config('services.paystack.secret_key');
    }

    private function http(): PendingRequest
    {
        if (! $this->configured()) {
            throw new RuntimeException('Paystack is not configured.');
        }

        return Http::baseUrl(config('services.paystack.base_url'))
            ->withToken(config('services.paystack.secret_key'))
            ->acceptJson()
            ->timeout(15)
            ->retry(2, 300, throw: false);
    }

    /** @return array{authorization_url: string, access_code: string, reference: string} */
    public function initialize(string $email, int $amountMinor, string $currency, string $reference, string $callbackUrl, array $metadata = []): array
    {
        $res = $this->http()->post('/transaction/initialize', [
            'email' => $email,
            'amount' => $amountMinor,
            'currency' => $currency,
            'reference' => $reference,
            'callback_url' => $callbackUrl,
            'metadata' => $metadata,
        ]);
        if (! $res->successful() || ! $res->json('status')) {
            throw new RuntimeException('Paystack initialize failed: '.$res->json('message', $res->status()));
        }

        return $res->json('data');
    }

    /** Transaction data from Paystack; `status` is success | failed | abandoned | ongoing | pending ... */
    public function verify(string $reference): array
    {
        $res = $this->http()->get('/transaction/verify/'.rawurlencode($reference));
        if (! $res->successful() || ! $res->json('status')) {
            throw new RuntimeException('Paystack verify failed: '.$res->json('message', $res->status()));
        }

        return $res->json('data');
    }

    /** Webhooks are signed with HMAC-SHA512 of the raw body using the secret key. */
    public function validSignature(string $payload, ?string $signature): bool
    {
        if (! $this->configured() || ! $signature) {
            return false;
        }

        return hash_equals(hash_hmac('sha512', $payload, config('services.paystack.secret_key')), $signature);
    }
}
