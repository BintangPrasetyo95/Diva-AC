<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Throwable;

#[Fillable(['name', 'email', 'password', 'username', 'role', 'no_telp', 'alamat', 'jenis_kelamin', 'tanggal_daftar'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** Session key that tells the next page that the verification mail could not be sent. */
    public const VERIFICATION_MAIL_FAILED = 'verification-mail-failed';

    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable;

    use SoftDeletes;

    protected $appends = ['nama_pelanggan', 'nama_mekanik'];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'tanggal_daftar' => 'date',
        ];
    }

    /**
     * Staff accounts are made by an admin, so they never need to verify. Only these two roles
     * are exempt: anything else, including no role at all, has to verify.
     */
    public function hasVerifiedEmail(): bool
    {
        return $this->isAdmin() || $this->isMekanik() || $this->email_verified_at !== null;
    }

    /**
     * A broken mail server must not break sign-up: the account exists by then, so an error page
     * would leave the customer unable to sign up again. They can ask for a new link instead.
     */
    public function sendEmailVerificationNotification(): void
    {
        if (blank($this->email)) {
            return;
        }

        try {
            parent::sendEmailVerificationNotification();
            session()->forget(self::VERIFICATION_MAIL_FAILED);
        } catch (Throwable $e) {
            report($e);
            session()->put(self::VERIFICATION_MAIL_FAILED, true); // not flash: sign-up redirects twice
        }
    }

    /** Call between fill() and save(): a new address has to be verified again. Says whether it changed. */
    public function unverifyChangedEmail(): bool
    {
        if (Str::lower((string) $this->getOriginal('email')) === Str::lower((string) $this->email)) {
            return false;
        }

        $this->email_verified_at = null;

        return true;
    }

    public function mekanik()
    {
        return $this->hasOne(Mekanik::class);
    }

    public function admin()
    {
        return $this->hasOne(Admin::class);
    }

    public function mobils()
    {
        return $this->hasMany(Mobil::class, 'id_pelanggan');
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isMekanik(): bool
    {
        return $this->role === 'mekanik';
    }

    public function isCustomer(): bool
    {
        return $this->role === 'customer';
    }

    public function getNamaPelangganAttribute()
    {
        return $this->name;
    }

    public function setNamaPelangganAttribute($value)
    {
        $this->attributes['name'] = $value;
    }

    public function getNamaMekanikAttribute()
    {
        return $this->name;
    }

    public function setNamaMekanikAttribute($value)
    {
        $this->attributes['name'] = $value;
    }
}
