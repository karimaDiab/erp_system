<?php

namespace App\Support;

/**
 * Money maths in whole piastres (cents) so totals never drift by a fraction.
 */
final class Money
{
    public static function toCents(float|int|string|null $amount): int
    {
        return (int) round(((float) $amount) * 100);
    }

    public static function fromCents(int $cents): float
    {
        return round($cents / 100, 2);
    }

    /** Tax on an amount at a percentage rate, rounded to the piastre. */
    public static function taxCents(int $baseCents, float|string $ratePercent): int
    {
        return (int) round($baseCents * ((float) $ratePercent) / 100);
    }
}
