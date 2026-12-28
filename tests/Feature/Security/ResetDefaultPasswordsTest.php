<?php

namespace Tests\Feature\Security;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ResetDefaultPasswordsTest extends TestCase
{
    use RefreshDatabase;

    /** @var array<string, User> */
    private array $users;

    protected function setUp(): void
    {
        parent::setUp();

        config(['session.driver' => 'database']);

        $make = fn (string $role, ?string $password, array $extra = []) => User::factory()->create([
            'role' => $role,
            'password' => $password,
            'remember_token' => 'old-token',
            ...$extra,
        ]);

        $this->users = [
            'customer123' => $make('customer', 'password123'),
            'customerPlain' => $make('customer', 'password'),
            'customerNoEmail' => $make('customer', 'password123', ['email' => null]),
            'customerDeleted' => $make('customer', 'password123', ['deleted_at' => now()]),
            'customerSafe' => $make('customer', 'something-else'),
            'customerNull' => $make('customer', null),
            'admin' => $make('admin', 'password'),
            'mekanik' => $make('mekanik', 'password123'),
        ];

        foreach ($this->users as $name => $user) {
            DB::table('sessions')->insert(['id' => $name, 'user_id' => $user->id, 'payload' => '', 'last_activity' => time()]);
        }
    }

    /** @return array<int, array<string, mixed>> */
    private function rows(): array
    {
        return DB::table('users')->orderBy('id')->get()->map(fn ($row) => (array) $row)->all();
    }

    private function runCommand(array $options = []): string
    {
        $this->assertSame(0, Artisan::call('accounts:reset-default-passwords', $options));

        return Artisan::output();
    }

    public function test_preview_lists_affected_accounts_and_changes_nothing(): void
    {
        $before = $this->rows();

        $output = $this->runCommand();

        $this->assertSame($before, $this->rows());
        $this->assertSame(count($this->users), DB::table('sessions')->count());

        foreach (['customer123', 'customerPlain', 'customerDeleted', 'admin', 'mekanik'] as $name) {
            $this->assertStringContainsString($this->users[$name]->email, $output);
        }

        $this->assertStringNotContainsString($this->users['customerSafe']->email, $output);
        $this->assertStringNotContainsString($this->users['customerNull']->email, $output);
        $this->assertStringContainsString('4 customer account(s)', $output);
        $this->assertStringContainsString('2 STAFF account(s)', $output);
        $this->assertStringContainsString('no email', $output);
        $this->assertStringContainsString('deleted account', $output);
        $this->assertStringContainsString('nothing was changed', $output);
    }

    public function test_apply_resets_only_affected_customers(): void
    {
        $output = $this->runCommand(['--apply' => true]);

        foreach (['customer123', 'customerPlain', 'customerNoEmail', 'customerDeleted'] as $name) {
            $user = User::withTrashed()->find($this->users[$name]->id);

            $this->assertFalse(Hash::check('password123', $user->password), $name);
            $this->assertFalse(Hash::check('password', $user->password), $name);
            $this->assertNotSame('old-token', $user->remember_token, $name);
            $this->assertDatabaseMissing('sessions', ['id' => $name]);
        }

        foreach (['customerSafe', 'customerNull', 'admin', 'mekanik'] as $name) {
            $user = User::find($this->users[$name]->id);

            $this->assertSame($this->users[$name]->password, $user->password, $name);
            $this->assertSame('old-token', $user->remember_token, $name);
            $this->assertDatabaseHas('sessions', ['id' => $name]);
        }

        $this->assertStringContainsString('4 customer password(s) replaced', $output);
        $this->assertStringContainsString('2 STAFF account(s)', $output);
        $this->assertStringContainsString('No customer accounts', $this->runCommand());
    }

    public function test_a_password_changed_while_the_command_runs_is_kept(): void
    {
        $id = $this->users['customer123']->id;
        // The owner saves a new password right after the command has read the old one.
        User::retrieved(fn (User $user) => $user->id === $id
            && DB::table('users')->where('id', $id)->update(['password' => 'new-hash']));

        $this->assertStringContainsString('3 customer password(s) replaced', $this->runCommand(['--apply' => true]));
        $this->assertSame('new-hash', DB::table('users')->where('id', $id)->value('password'));
        $this->assertDatabaseHas('sessions', ['id' => 'customer123']);
    }

    public function test_output_never_contains_passwords_or_hashes(): void
    {
        $output = $this->runCommand().$this->runCommand(['--apply' => true]);

        $this->assertStringNotContainsString('password123', $output);
        $this->assertStringNotContainsString('$2y$', $output);
    }

    public function test_apply_warns_when_sessions_are_not_in_the_database(): void
    {
        config(['session.driver' => 'file']);

        $this->assertStringContainsString('stay logged in', $this->runCommand(['--apply' => true]));
        $this->assertDatabaseHas('sessions', ['id' => 'customer123']);
    }

    public function test_every_account_is_found_across_chunks(): void
    {
        User::factory()->count(210)->create(['role' => 'customer', 'password' => Hash::make('password123')]);

        $this->assertStringContainsString('214 customer password(s) replaced', $this->runCommand(['--apply' => true]));
    }
}
