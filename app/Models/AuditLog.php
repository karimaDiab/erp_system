<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class AuditLog extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['user_id', 'event', 'subject_type', 'subject_id', 'description', 'properties'];

    protected function casts(): array
    {
        return ['properties' => 'array', 'created_at' => 'datetime'];
    }

    public static function record(string $event, string $description, ?Model $subject = null, array $properties = []): self
    {
        return static::create([
            'user_id' => auth()->id(),
            'event' => $event,
            'subject_type' => $subject?->getMorphClass(),
            'subject_id' => $subject?->getKey(),
            'description' => $description,
            'properties' => ($subject && method_exists($subject, 'auditLabel') ? ['label' => $subject->auditLabel()] : []) + $properties ?: null,
        ]);
    }

    /** The entry as a sentence in the current language. */
    public function title(): string
    {
        $label = $this->properties['label'] ?? '';
        $type = __(ucfirst(str_replace('_', ' ', (string) $this->subject_type)));

        return match ($this->event) {
            'login' => __(':name signed in', ['name' => $this->user?->name ?? $label]),
            'issued' => __('Invoice :number issued', ['number' => $label]),
            'approved' => __('Bill :number approved', ['number' => $label]),
            'created' => __(':type :label created', ['type' => $type, 'label' => $label]),
            'updated' => __(':type :label updated', ['type' => $type, 'label' => $label]),
            'deleted' => __(':type :label deleted', ['type' => $type, 'label' => $label]),
            default => $this->description,
        };
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function subject(): MorphTo
    {
        return $this->morphTo();
    }
}
