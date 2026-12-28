<?php

namespace App\Support;

use Spatie\Backup\BackupDestination\BackupDestination;
use Spatie\Backup\Config\Config;
use Spatie\Backup\Tasks\Monitor\HealthCheck;

/**
 * Makes backup:monitor report (and email) that backups are stored without encryption.
 * It checks the settings, not the archives, and never stops a backup.
 */
class ArchiveIsEncrypted extends HealthCheck
{
    public const MESSAGE = 'Backups are NOT encrypted: customer data is stored readable. Set BACKUP_ARCHIVE_PASSWORD in .env.';

    public function name(): string
    {
        return 'Archive is encrypted';
    }

    public function checkHealth(BackupDestination $backupDestination): void
    {
        $this->failUnless(self::isConfigured(), self::MESSAGE);
    }

    public static function isConfigured(): bool
    {
        $config = app(Config::class)->backup;

        return $config->password !== null && $config->encryption->shouldEncrypt();
    }
}
