<?php

namespace Tests\Feature\Security;

use App\Models\Admin;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class CreateAdminTest extends TestCase
{
    use RefreshDatabase;

    private const VALID = [
        'Name' => 'Pemilik',
        'Email' => 'Owner@Example.test',
        'Username' => 'pemilik',
        'Password' => 'rahasia-bengkel',
        'Confirm password' => 'rahasia-bengkel',
    ];

    private function runWith(array $answers = [])
    {
        $command = $this->artisan('admin:create');

        foreach ([...self::VALID, ...$answers] as $question => $answer) {
            $command->expectsQuestion($question, $answer);
        }

        return $command;
    }

    public function test_it_creates_a_verified_admin_who_can_log_in(): void
    {
        $this->runWith()->doesntExpectOutputToContain('rahasia-bengkel')->assertSuccessful()->run();

        $user = User::where('email', 'owner@example.test')->firstOrFail();

        $this->assertSame('admin', $user->role);
        $this->assertSame('pemilik', $user->username);
        $this->assertTrue($user->hasVerifiedEmail());
        $this->assertNotNull($user->admin);

        $this->post(route('login.store'), ['email' => 'Owner@Example.test', 'password' => 'rahasia-bengkel']);
        $this->assertAuthenticatedAs($user);
        $this->get(route('admin.users'))->assertOk();
    }

    /** @return array<string, array{array<string, string|null>}> */
    public static function invalidInput(): array
    {
        return [
            'no name' => [['Name' => null]],
            'bad email' => [['Email' => 'bukan-email']],
            'email in use' => [['Email' => 'taken@example.test']],
            'username in use' => [['Username' => 'taken']],
            'username with spaces' => [['Username' => 'pemilik bengkel']],
            'short password' => [['Password' => 'pendek', 'Confirm password' => 'pendek']],
            'unconfirmed password' => [['Confirm password' => 'salah-ketik']],
        ];
    }

    #[DataProvider('invalidInput')]
    public function test_it_rejects_invalid_input(array $answers): void
    {
        User::factory()->create(['email' => 'taken@example.test', 'username' => 'taken', 'role' => 'customer']);

        $this->runWith($answers)->assertFailed()->run();

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('admins', 0);
    }

    public function test_a_deleted_accounts_email_and_username_are_still_taken(): void
    {
        User::factory()->create(['email' => 'owner@example.test', 'username' => 'pemilik', 'deleted_at' => now()]);

        $this->runWith()->assertFailed()->run();

        $this->assertSame(1, User::withTrashed()->count());
    }

    public function test_no_user_is_left_behind_when_the_admin_row_fails(): void
    {
        Admin::creating(fn () => throw new RuntimeException('admins insert failed'));

        try {
            $this->runWith()->run();
            $this->fail('The insert should have failed.');
        } catch (RuntimeException $e) {
            $this->assertSame('admins insert failed', $e->getMessage());
        }

        $this->assertDatabaseCount('users', 0);
    }

    public function test_it_creates_nothing_without_interaction(): void
    {
        $this->assertSame(1, Artisan::call('admin:create', ['--no-interaction' => true]));
        $this->assertDatabaseCount('users', 0);
    }

    public function test_the_password_cannot_be_passed_on_the_command_line(): void
    {
        $definition = Artisan::all()['admin:create']->getDefinition();

        $this->assertSame([], $definition->getArguments());
        $this->assertFalse($definition->hasOption('password'));
    }
}
