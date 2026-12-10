<?php

namespace App\Models\Concerns;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

/**
 * Records create/update/delete events of the model in the audit log.
 */
trait Auditable
{
    public static function bootAuditable(): void
    {
        static::created(fn (Model $m) => AuditLog::record('created', class_basename($m).' '.$m->auditLabel().' created', $m));
        static::updated(function (Model $m) {
            $changes = collect($m->getChanges())->except(['updated_at'])->keys()->all();
            if ($changes !== []) {
                AuditLog::record('updated', class_basename($m).' '.$m->auditLabel().' updated', $m, ['fields' => $changes]);
            }
        });
        static::deleted(fn (Model $m) => AuditLog::record('deleted', class_basename($m).' '.$m->auditLabel().' deleted', $m));
    }

    public function auditLabel(): string
    {
        $attributes = $this->getAttributes();

        return (string) ($attributes['number'] ?? $attributes['code'] ?? $attributes['name'] ?? $this->getKey());
    }
}
