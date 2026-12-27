<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Symfony\Component\Console\Formatter\OutputFormatter;

class ResetDefaultPasswords extends Command
{
    /** Passwords this app used to hand out by itself. */
    private const DEFAULTS = ['password123', 'password'];

    protected $signature = 'accounts:reset-default-passwords
        {--apply : Replace the passwords of affected customers (without this, nothing is changed)}';

    protected $description = 'Find accounts that still have a known default password; with --apply, reset the customers among them';

    public function handle(): int
    {
        $apply = (bool) $this->option('apply');
        $customers = $staff = [];
        $changed = 0;

        // Accounts without a password cannot log in, so they are not at risk.
        // Deleted accounts are included because they could be restored.
        $query = User::withTrashed()->whereNotNull('password');

        $this->line("Checking {$query->count()} accounts. Password checks are slow on purpose, so this can take a while.");

        $query->chunkById(100, function ($users) use ($apply, &$customers, &$staff, &$changed): void {
            foreach ($users as $user) {
                if (! $this->hasDefaultPassword($user)) {
                    continue;
                }

                if (! $user->isCustomer()) {
                    $staff[] = $this->row($user);

                    continue;
                }

                $customers[] = $this->row($user);

                if ($apply && $this->resetPassword($user)) {
                    $changed++;
                }
            }
        });

        $headers = ['ID', 'Role', 'Name', 'Email', 'Notes'];

        if ($customers) {
            $this->info(count($customers).' customer account(s) with a default password:');
            $this->table($headers, $customers);
        } else {
            $this->info('No customer accounts with a default password.');
        }

        if ($staff) {
            $this->warn(count($staff).' STAFF account(s) with a default password. This command never changes them; set a new password for each one now:');
            $this->table($headers, $staff);
        }

        if (! $apply) {
            $this->line('Preview only, nothing was changed.'.($customers ? ' Run again with --apply to reset the customer accounts.' : ''));

            return self::SUCCESS;
        }

        $this->info("{$changed} customer password(s) replaced. These customers set a new one through \"forgot password\".");

        if ($changed && ! $this->usesDatabaseSessions()) {
            $this->warn('Sessions are not stored in the database, so customers who are already logged in stay logged in until their session expires.');
        }

        return self::SUCCESS;
    }

    private function hasDefaultPassword(User $user): bool
    {
        foreach (self::DEFAULTS as $default) {
            // Not Hash::check(), which throws on hashes made with another algorithm.
            if (password_verify($default, $user->password)) {
                return true;
            }
        }

        return false;
    }

    private function resetPassword(User $user): bool
    {
        return DB::transaction(function () use ($user): bool {
            // Matching the old hash leaves an account alone if its owner changed the password meanwhile.
            $updated = User::withTrashed()
                ->whereKey($user->getKey())
                ->where('role', 'customer')
                ->where('password', $user->password)
                ->update(['password' => Hash::make(Str::random(40)), 'remember_token' => Str::random(60)]);

            if ($updated && $this->usesDatabaseSessions()) {
                DB::connection(config('session.connection'))
                    ->table(config('session.table'))
                    ->where('user_id', $user->getKey())
                    ->delete();
            }

            return $updated > 0;
        });
    }

    private function usesDatabaseSessions(): bool
    {
        return config('session.driver') === 'database';
    }

    /** @return array<int, string|int> */
    private function row(User $user): array
    {
        $notes = array_filter([
            blank($user->email) ? 'no email: cannot use forgot password until staff add one' : null,
            $user->trashed() ? 'deleted account' : null,
        ]);

        return [
            $user->id,
            $user->role,
            OutputFormatter::escape((string) $user->name),
            OutputFormatter::escape((string) $user->email),
            implode('; ', $notes),
        ];
    }
}
