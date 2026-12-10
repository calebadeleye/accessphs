<?php

namespace Tests\Unit;

use App\Support\Totp;
use PHPUnit\Framework\TestCase;

class TotpTest extends TestCase
{
    /** RFC 6238 appendix B (SHA-1), last six digits of the published 8-digit values. */
    public function test_matches_rfc_6238_reference_values(): void
    {
        $secret = Totp::base32Encode('12345678901234567890');
        foreach ([59 => '287082', 1111111109 => '081804', 1111111111 => '050471', 1234567890 => '005924', 2000000000 => '279037', 20000000000 => '353130'] as $time => $code) {
            $this->assertSame($code, Totp::at($secret, Totp::step($time)), "t={$time}");
        }
    }

    public function test_base32_round_trips_and_verify_allows_one_step_of_drift_but_no_replay(): void
    {
        $bytes = random_bytes(20);
        $this->assertSame($bytes, Totp::base32Decode(Totp::base32Encode($bytes)));

        $secret = Totp::generateSecret();
        $t = 1_800_000_000;
        $code = Totp::at($secret, Totp::step($t) - 1);
        $this->assertSame(Totp::step($t) - 1, Totp::verify($secret, $code, null, $t));
        $this->assertNull(Totp::verify($secret, $code, Totp::step($t) - 1, $t), 'a used step is refused');
        $this->assertNull(Totp::verify($secret, Totp::at($secret, Totp::step($t) - 3), null, $t), 'old codes are refused');
        $this->assertNull(Totp::verify($secret, 'abc123', null, $t));
        $this->assertStringStartsWith('otpauth://totp/Access%20PHS:a%40b.test?secret=', Totp::uri($secret, 'a@b.test', 'Access PHS'));
    }
}
