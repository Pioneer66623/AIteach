<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Services\UserProfileService;

class UserProfileServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        $this->app->bind(UserProfileService::class, function ($app) {
            return new UserProfileService();
        });
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        //
    }
}