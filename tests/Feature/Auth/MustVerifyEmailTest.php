<?php

namespace Tests\Feature\Auth;

use App\Actions\Fortify\ResetUserPassword;
use App\Models\Pelanggan;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Tests\TestCase;

/** Customers verify their email before they reach their account. Staff never have to. */
class MustVerifyEmailTest extends TestCase
{
    use RefreshDatabase;

    private function register(array $attrs = [])
    {
        Http::fake(['challenges.cloudflare.com/*' => Http::response(['success' => true])]);

        return $this->post(route('register.store'), [
            'name' => 'Budi',
            'username' => 'budi',
            'email' => 'budi@example.test',
            'no_telp' => '0812',
            'password' => 'password',
            'password_confirmation' => 'password',
            'cf-turnstile-response' => 'token',
            ...$attrs,
        ]);
    }

    private function unverified(string $role): User
    {
        return User::factory()->unverified()->create(['role' => $role]);
    }

    private function breakMailer(): void
    {
        Mail::extend('broken', fn () => new class extends AbstractTransport
        {
            protected function doSend(SentMessage $message): void
            {
                throw new TransportException('Mail server is down');
            }

            public function __toString(): string
            {
                return 'broken';
            }
        });
        config(['mail.default' => 'broken', 'mail.mailers.broken' => ['transport' => 'broken']]);
    }

    private function assertBlocked(): void
    {
        foreach (['dashboard', 'admin.my-account', 'security.edit', 'appearance.edit'] as $route) {
            $this->get(route($route))->assertRedirect(route('verification.notice'));
        }
    }

    public function test_a_new_customer_must_verify_before_reaching_their_account(): void
    {
        Notification::fake();

        $this->register()->assertRedirect(route('dashboard', absolute: false));
        $user = User::sole();
        $this->assertBlocked();
        $this->get(route('verification.notice'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('auth/verify-email')->where('mailFailed', false));

        $link = null;
        Notification::assertSentTo($user, VerifyEmail::class, function ($notification) use ($user, &$link) {
            $link = $notification->toMail($user)->actionUrl;

            return true;
        });
        $this->get($link)->assertRedirect();
        $this->get(route('dashboard'))->assertRedirect(route('admin.my-account'));
        $this->get(route('admin.my-account'))->assertOk();
    }

    public function test_sign_up_cannot_choose_an_exempt_role(): void
    {
        $this->register(['role' => 'admin', 'email_verified_at' => now()->toDateTimeString()]);

        $this->assertSame('customer', User::sole()->role);
        $this->assertBlocked();
    }

    public function test_only_the_staff_roles_are_exempt(): void
    {
        foreach (['admin', 'mekanik'] as $role) {
            $this->actingAs($this->unverified($role))->get(route('dashboard'))->assertOk();
            $this->get(route('profile.edit'))->assertInertia(fn (Assert $page) => $page->where('mustVerifyEmail', false));
        }

        foreach (['customer', null, 'Admin', ''] as $role) {
            $this->assertFalse((new User)->forceFill(['role' => $role])->hasVerifiedEmail());
        }

        $this->assertFalse(Pelanggan::find($this->unverified('customer')->id)->hasVerifiedEmail());
    }

    public function test_staff_who_become_a_customer_must_verify(): void
    {
        $user = $this->unverified('mekanik');

        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->put(route('admin.users.update', $user), ['name' => 'Budi', 'email' => $user->email, 'username' => 'budi', 'role' => 'customer'])
            ->assertSessionHasNoErrors();

        $this->actingAs($user->fresh());
        $this->assertBlocked();
    }

    public function test_a_password_reset_verifies_the_address_it_was_sent_to(): void
    {
        Notification::fake();
        // Made by staff, typed with capitals. Login and reset look for the lowercase address.
        $this->actingAs(User::factory()->create(['role' => 'admin']))->post(route('customers.store'), [
            'nama_pelanggan' => 'Siti',
            'no_telp' => '0812',
            'email' => 'Siti@Example.test',
            'jenis_kelamin' => 'P',
            'alamat' => 'Jl. Satu',
        ])->assertSessionHasNoErrors();
        auth()->logout();
        $user = User::where('email', 'siti@example.test')->sole();
        $this->assertNull($user->email_verified_at);

        $this->post(route('password.email'), ['email' => 'Siti@Example.test']);
        Notification::assertSentTo($user, ResetPassword::class, function ($notification) {
            $this->post(route('password.update'), [
                'token' => $notification->token,
                'email' => 'siti@example.test',
                'password' => 'milik-saya',
                'password_confirmation' => 'milik-saya',
            ])->assertSessionHasNoErrors();

            return true;
        });

        $this->assertNotNull($user->fresh()->email_verified_at);
        $this->post(route('login.store'), ['email' => 'siti@example.test', 'password' => 'milik-saya']);
        $this->get(route('admin.my-account'))->assertOk();
    }

    /** Someone who signed up with another person's address must not stay logged in once its owner takes over. */
    public function test_a_new_password_logs_out_other_sessions(): void
    {
        $user = User::factory()->unverified()->create(['role' => 'customer', 'password' => 'password']);
        $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);
        $this->get(route('profile.edit'))->assertOk();

        (new ResetUserPassword)->reset($user->fresh(), ['password' => 'milik-saya', 'password_confirmation' => 'milik-saya']);
        $this->app['auth']->forgetGuards(); // the next request comes from the other session

        $this->get(route('admin.my-account'))->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_changing_your_own_password_keeps_you_logged_in(): void
    {
        $user = User::factory()->create(['role' => 'customer', 'password' => 'password']);
        $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);
        $this->get(route('profile.edit'))->assertOk();

        $this->put(route('user-password.update'), ['current_password' => 'password', 'password' => 'milik-saya', 'password_confirmation' => 'milik-saya'])
            ->assertSessionHasNoErrors();
        $this->app['auth']->forgetGuards();

        $this->get(route('admin.my-account'))->assertOk();
    }

    public function test_a_reset_keeps_the_original_verification_date(): void
    {
        $date = now()->subYear()->startOfSecond();
        $user = User::factory()->create(['email_verified_at' => $date]);

        $this->post(route('password.update'), [
            'token' => app('auth.password.broker')->createToken($user),
            'email' => $user->email,
            'password' => 'milik-saya',
            'password_confirmation' => 'milik-saya',
        ])->assertSessionHasNoErrors();

        $this->assertTrue($date->equalTo($user->fresh()->email_verified_at));
    }

    public function test_a_customer_who_changes_their_email_must_verify_the_new_one(): void
    {
        Notification::fake();
        $user = User::factory()->create(['role' => 'customer', 'email' => 'budi@example.test']);
        $update = fn (string $email) => $this->actingAs($user->fresh())
            ->patch(route('profile.update'), ['name' => 'Budi', 'username' => 'budi', 'no_telp' => '0812', 'email' => $email])
            ->assertSessionHasNoErrors()->assertRedirect(route('profile.edit'));

        $update('BUDI@example.test'); // the same address
        Notification::assertNothingSent();
        $this->assertNotNull($user->fresh()->email_verified_at);

        $update('baru@example.test');
        Notification::assertSentTo($user, VerifyEmail::class);
        $this->actingAs($user->fresh());
        $this->assertBlocked();

        // The profile stays open, so a mistyped address can still be corrected.
        $this->get(route('profile.edit'))->assertOk()->assertInertia(fn (Assert $page) => $page->where('mustVerifyEmail', true));
        $update('benar@example.test');
        Notification::assertSentToTimes($user, VerifyEmail::class, 2);
    }

    public function test_staff_who_change_their_own_email_get_no_verification_mail(): void
    {
        Notification::fake();
        $user = User::factory()->create(['role' => 'admin']);

        $this->actingAs($user)->patch(route('profile.update'), ['name' => 'Budi', 'username' => 'budi', 'no_telp' => '0812', 'email' => 'baru@example.test'])
            ->assertSessionHasNoErrors();

        Notification::assertNothingSent();
        $this->get(route('dashboard'))->assertOk();
    }

    public function test_an_email_changed_by_staff_must_be_verified_again(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $save = fn (User $user, string $email) => [
            $this->put(route('customers.update', $user), ['nama_pelanggan' => 'Budi', 'email' => $email, 'no_telp' => '0812', 'jenis_kelamin' => 'L', 'alamat' => 'Jl. Satu'])->assertSessionHasNoErrors(),
            $user->refresh(),
        ];

        $customer = User::factory()->create(['role' => 'customer']);
        $save($customer, $customer->email);
        $this->assertNotNull($customer->email_verified_at);
        $save($customer, 'baru@example.test');
        $this->assertNull($customer->email_verified_at);

        $other = User::factory()->create(['role' => 'customer']);
        $this->put(route('admin.users.update', $other), ['name' => 'Budi', 'email' => 'lain@example.test', 'username' => 'budi', 'role' => 'customer'])
            ->assertSessionHasNoErrors();
        $this->assertNull($other->fresh()->email_verified_at);
    }

    public function test_a_broken_mail_server_does_not_break_sign_up(): void
    {
        Exceptions::fake();
        $this->breakMailer();

        $this->register()->assertRedirect(route('dashboard', absolute: false));

        $this->assertAuthenticatedAs(User::sole());
        Exceptions::assertReported(TransportException::class);

        // The message survives both redirects, and is shown once.
        $this->get(route('dashboard'))->assertRedirect(route('verification.notice'));
        $this->get(route('verification.notice'))->assertInertia(fn (Assert $page) => $page->where('mailFailed', true));
        $this->get(route('verification.notice'))->assertInertia(fn (Assert $page) => $page->where('mailFailed', false));

        // Asking again while it is still broken says so too.
        $this->from(route('verification.notice'))->post(route('verification.send'))->assertRedirect(route('verification.notice'));
        $this->get(route('verification.notice'))->assertInertia(fn (Assert $page) => $page->where('mailFailed', true));

        config(['mail.default' => 'array']);
        $this->from(route('verification.notice'))->post(route('verification.send'));
        $this->get(route('verification.notice'))
            ->assertInertia(fn (Assert $page) => $page->where('mailFailed', false)->where('status', 'verification-link-sent'));
    }

    public function test_an_account_without_an_email_is_not_sent_a_mail(): void
    {
        Notification::fake();
        $user = User::factory()->unverified()->create(['role' => 'customer', 'email' => null]);

        $this->actingAs($user)->get(route('verification.notice'))->assertOk();
        $this->post(route('verification.send'))->assertRedirect();

        Notification::assertNothingSent();
    }
}
