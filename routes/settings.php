<?php

use App\Http\Controllers\Admin\WorkshopSettingsController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use App\Http\Controllers\Settings\ServiceSettingsController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'private'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
});

Route::middleware(['auth', 'verified', 'private'])->group(function () {
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('settings/security', [SecurityController::class, 'edit'])->name('security.edit');

    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::inertia('settings/appearance', 'settings/appearance')->name('appearance.edit');
});

Route::middleware(['auth', 'verified', 'private', 'role:admin'])->group(function () {
    Route::get('admin/landing-services', [ServiceSettingsController::class, 'edit'])->name('services.settings.edit');
    Route::patch('admin/landing-services', [ServiceSettingsController::class, 'update'])->name('services.settings.update');

    Route::get('admin/workshop-settings', [WorkshopSettingsController::class, 'edit'])->name('workshop.settings.edit');
    Route::patch('admin/workshop-settings', [WorkshopSettingsController::class, 'update'])->name('workshop.settings.update');
});
