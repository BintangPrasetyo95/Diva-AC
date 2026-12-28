<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Daily backup, in APP_TIMEZONE. Cleaning comes after the backup because that creates the folder on
// Drive, and the monitor last so it sees the result. A failing command is written to the log.
// The lock expires after 6 hours, so a crashed run cannot block the next day.
$backupTime = Carbon::createFromFormat('H:i', config('backup.time'));
// Isolated: not while someone makes a backup on the backup page.
Schedule::command('backup:run --isolated')->dailyAt($backupTime->format('H:i'))->withoutOverlapping(360);
Schedule::command('backup:clean')->dailyAt($backupTime->addMinutes(30)->format('H:i'))->withoutOverlapping(360);
Schedule::command('backup:monitor')->dailyAt($backupTime->addMinutes(30)->format('H:i'))->withoutOverlapping(360);
