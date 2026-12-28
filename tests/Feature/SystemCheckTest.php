<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\SystemCheck;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Spatie\Backup\Config\Config;
use Tests\TestCase;

class SystemCheckTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('google');
        config(['logging.default' => 'null']);
        $this->usePassword('test-password');
    }

    private function usePassword(?string $password): void
    {
        config(['backup.backup.password' => $password]);
        $this->app->forgetInstance(Config::class); // the package keeps one parsed copy
        $this->app->forgetScopedInstances();
    }

    private function backupFrom(int $daysAgo): void
    {
        Storage::disk('google')->put(config('backup.backup.name').'/'.now()->subDays($daysAgo)->format('Y-m-d-H-i-s').'.zip', 'x');
    }

    public function test_nothing_is_reported_when_all_is_well(): void
    {
        $this->backupFrom(SystemCheck::MAX_BACKUP_AGE_DAYS);

        $this->assertSame([], SystemCheck::problems());
    }

    public function test_a_missing_and_an_old_backup_are_reported_until_there_is_a_new_one(): void
    {
        $this->assertSame([['problem' => 'no_backup']], SystemCheck::problems());

        $this->travel(2)->minutes();
        $this->backupFrom(5);
        $this->assertSame([['problem' => 'old_backup', 'date' => now()->subDays(5)->toDateString()]], SystemCheck::problems());

        $this->travel(2)->minutes();
        $this->backupFrom(0);
        $this->assertSame([], SystemCheck::problems());
    }

    public function test_a_missing_backup_password_is_reported(): void
    {
        $this->backupFrom(0);
        $this->usePassword(null);

        $this->assertSame([['problem' => 'backup_password']], SystemCheck::problems());
    }

    public function test_an_unreachable_drive_is_reported_and_the_dashboard_still_opens(): void
    {
        Storage::shouldReceive('disk')->with('google')->once()->andThrow(new RuntimeException('invalid_grant'));

        $this->actingAs(User::factory()->create(['role' => 'admin']))->get(route('dashboard'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->missing('problems')
                ->loadDeferredProps(fn (Assert $page) => $page->where('problems', [['problem' => 'drive']])));
    }

    public function test_mechanics_do_not_get_the_check(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'mekanik']))->get(route('dashboard'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->missing('problems')->missing('deferredProps'));
        $this->assertNull(cache('system-check:drive'));
    }
}
