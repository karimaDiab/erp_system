<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();
        $locale = app()->getLocale();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'initials' => $user->initials(),
                    'job_title' => $user->job_title,
                    'roles' => $user->getRoleNames(),
                    'permissions' => $user->hasRole('Administrator')
                        ? ['*']
                        : $user->getAllPermissions()->pluck('name'),
                ] : null,
            ],
            'locale' => $locale,
            'translations' => fn () => $this->translations($locale),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }

    /** @return array<string, string> */
    private function translations(string $locale): array
    {
        if ($locale === 'en') {
            return [];
        }
        $path = lang_path("{$locale}.json");

        return File::exists($path) ? json_decode(File::get($path), true, flags: JSON_THROW_ON_ERROR) : [];
    }
}
