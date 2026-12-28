<?php

namespace App\Console\Commands;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class CreateAdmin extends Command
{
    use PasswordValidationRules, ProfileValidationRules;

    protected $signature = 'admin:create';

    protected $description = 'Create an admin account (asks for the details; the password is never shown)';

    public function handle(): int
    {
        $input = [
            'name' => $this->ask('Name'),
            // Fortify lowercases the email at login, so it must be stored that way.
            'email' => Str::lower((string) $this->ask('Email')),
            'username' => $this->ask('Username'),
            // No fallback: fail rather than show the password if the terminal cannot hide it.
            'password' => $this->secret('Password', false),
            'password_confirmation' => $this->secret('Confirm password', false),
        ];

        $validator = Validator::make($input, [
            'name' => $this->nameRules(),
            'email' => $this->emailRules(),
            'username' => $this->usernameRules(),
            'password' => $this->passwordRules(),
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            $this->line('No account was created.');

            return self::FAILURE;
        }

        DB::transaction(function () use ($validator): void {
            $user = new User;
            $user->forceFill([
                ...$validator->safe()->only(['name', 'email', 'username', 'password']),
                'role' => 'admin',
                'email_verified_at' => now(),
            ])->save();
            $user->admin()->create();
        });

        $this->info("Admin {$input['email']} created. They can log in now.");

        return self::SUCCESS;
    }
}
