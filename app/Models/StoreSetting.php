<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Cache;

class StoreSetting extends Model
{
    use SoftDeletes;

    /** Cache key: 'open' or 'closed' until midnight, set by an admin. */
    public const OVERRIDE = 'store_status_override';

    protected $fillable = [
        'name',
        'email',
        'phone',
        'whatsapp',
        'address',
        'maps_link',
        'instagram_link',
        'facebook_link',
        'tiktok_link',
        'opening_hours',
        'logo_path',
        'favicon_path',
    ];

    protected $casts = [
        'opening_hours' => 'array',
    ];

    protected $appends = ['logo_url', 'favicon_url'];

    public function getLogoUrlAttribute()
    {
        if (! $this->logo_path) {
            return null;
        }
        if (str_starts_with($this->logo_path, 'google:')) {
            return route('drive.image', ['path' => substr($this->logo_path, 7)]);
        }

        return asset('storage/'.$this->logo_path);
    }

    public function getFaviconUrlAttribute()
    {
        if (! $this->favicon_path) {
            return null;
        }
        if (str_starts_with($this->favicon_path, 'google:')) {
            return route('drive.image', ['path' => substr($this->favicon_path, 7)]);
        }

        return asset('storage/'.$this->favicon_path);
    }

    public function isOpenNow(): bool
    {
        return $this->status()['is_open'];
    }

    /**
     * Open or closed, and why: the opening hours, or an admin who changed it for today.
     *
     * @return array{is_open: bool, is_manual: bool, time: string, hours: array{open: string, close: string}|null, next: array{in_days: int, day: string, time: string}|null}
     */
    public function status(): array
    {
        $now = now();
        $time = $now->format('H:i');
        $hours = $this->hoursOn($now);
        $override = Cache::get(self::OVERRIDE);

        return [
            'is_open' => $override
                ? $override === 'open'
                : $hours !== null && $time >= $hours['open'] && $time <= $hours['close'],
            'is_manual' => (bool) $override,
            'time' => $time,
            'hours' => $hours,
            'next' => $this->nextOpening($now),
        ];
    }

    /** Null when the workshop is closed that day, or when the times make no sense. */
    private function hoursOn(CarbonInterface $day): ?array
    {
        $hours = $this->opening_hours[$day->englishDayOfWeek] ?? null; // e.g., 'Monday'

        if (! $hours || ! empty($hours['is_closed']) || empty($hours['open']) || empty($hours['close']) || $hours['open'] > $hours['close']) {
            return null;
        }

        return ['open' => $hours['open'], 'close' => $hours['close']];
    }

    /** The next opening by the opening hours, at most a week ahead. */
    private function nextOpening(CarbonInterface $now): ?array
    {
        foreach (range(0, 7) as $days) {
            $day = $now->copy()->addDays($days);
            $hours = $this->hoursOn($day);

            if ($hours && ($days > 0 || $now->format('H:i') < $hours['open'])) {
                return ['in_days' => $days, 'day' => strtolower($day->englishDayOfWeek), 'time' => $hours['open']];
            }
        }

        return null;
    }
}
