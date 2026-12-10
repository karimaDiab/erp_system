<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Model;

final class DocumentNumber
{
    /**
     * Next sequential number such as INV-10483, continuing from the highest one in use.
     *
     * @param  class-string<Model>  $model
     */
    public static function next(string $model, string $prefix, int $start = 1, int $pad = 0): string
    {
        $last = $model::query()
            ->where('number', 'like', $prefix.'%')
            ->lockForUpdate()
            ->pluck('number')
            ->map(fn (string $n) => (int) substr($n, strlen($prefix)))
            ->max();

        $next = max($start, ($last ?? 0) + 1);

        return $prefix.str_pad((string) $next, $pad, '0', STR_PAD_LEFT);
    }
}
