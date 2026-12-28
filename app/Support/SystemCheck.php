<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Spatie\Backup\BackupDestination\BackupDestination;
use Throwable;

/** Problems that would otherwise go unnoticed, shown to admins on the dashboard. */
class SystemCheck
{
    /** More than a weekend with a day off, because the workshop's computer is off then. */
    public const MAX_BACKUP_AGE_DAYS = 4;

    private const CACHE_KEY = 'system-check:drive';

    /** @return list<array{problem: string, date?: string}> `problem` ends the text key dash_problem_* */
    public static function problems(): array
    {
        $problems = [];
        $drive = Cache::get(self::CACHE_KEY) ?? self::checkDrive();

        if (! $drive['works']) {
            $problems[] = ['problem' => 'drive'];
        } elseif ($drive['lastBackup'] === null) {
            $problems[] = ['problem' => 'no_backup'];
        } elseif (self::isOld($drive['lastBackup'])) {
            $problems[] = ['problem' => 'old_backup', 'date' => $drive['lastBackup']];
        }

        if (! ArchiveIsEncrypted::isConfigured()) {
            $problems[] = ['problem' => 'backup_password'];
        }

        return $problems;
    }

    /** @return array{works: bool, lastBackup: string|null} */
    private static function checkDrive(): array
    {
        $folder = config('backup.backup.name');

        try {
            // Google Drive reports an error for a folder that does not exist yet, so look for it first.
            $hasFolder = in_array($folder, Storage::disk('google')->directories(), true);
            $newest = $hasFolder ? BackupDestination::create('google', $folder)->newestBackup() : null;
            $result = ['works' => true, 'lastBackup' => $newest?->date()->toDateString()];
        } catch (Throwable $e) {
            report($e);
            $result = ['works' => false, 'lastBackup' => null];
        }

        // Asking Google takes seconds. A problem is checked again soon, so the notice goes away once it is solved.
        $isFine = $result['lastBackup'] !== null && ! self::isOld($result['lastBackup']);
        Cache::put(self::CACHE_KEY, $result, $isFine ? now()->addHour() : now()->addMinute());

        return $result;
    }

    private static function isOld(string $date): bool
    {
        return $date < now()->subDays(self::MAX_BACKUP_AGE_DAYS)->toDateString();
    }

    /** Look again at the next check, such as after a new backup. */
    public static function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
