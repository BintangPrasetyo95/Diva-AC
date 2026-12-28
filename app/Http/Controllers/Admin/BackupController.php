<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\SystemCheck;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Backup\BackupDestination\Backup;
use Spatie\Backup\BackupDestination\BackupDestination;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;
use ZipArchive;

class BackupController extends Controller
{
    /** Exit code of backup:run when another backup is running. The daily one uses the same lock. */
    private const BUSY = 75;

    public function index(): Response
    {
        return Inertia::render('admin/backups', [
            'dailyAt' => config('backup.time'),
            'downloadError' => session('downloadError'),
            // Later, because Google Drive can take a few seconds to answer.
            'problems' => Inertia::defer(fn () => SystemCheck::problems()),
            'backups' => Inertia::defer(fn () => $this->backups()),
        ]);
    }

    public function store(): RedirectResponse
    {
        // Finish the backup, also when it takes long or the page is closed.
        set_time_limit(0);
        ignore_user_abort(true);

        // On Windows pg_dump needs SystemRoot, but a process that a web page starts only gets the
        // variables that are in $_SERVER.
        if (getenv('SystemRoot') !== false) {
            $_SERVER['SystemRoot'] = getenv('SystemRoot');
        }

        try {
            $result = Artisan::call('backup:run', ['--isolated' => self::BUSY]);
        } catch (Throwable $e) {
            report($e);
            $result = 1;
        }

        SystemCheck::forget();

        Inertia::flash('toast', match ($result) {
            0 => ['type' => 'success', 'message' => 'The backup is on Google Drive.', 'key' => 'bak_done'],
            self::BUSY => ['type' => 'error', 'message' => 'Another backup is running. Try again in a few minutes.', 'key' => 'bak_busy'],
            default => ['type' => 'error', 'message' => 'The backup failed.', 'key' => 'bak_failed'],
        });

        return to_route('admin.backups');
    }

    /** Only encrypted files leave the server: a backup holds the data of every customer. */
    public function download(Request $request, string $file): BinaryFileResponse|RedirectResponse
    {
        $path = config('backup.backup.name').'/'.$file;
        $copy = tempnam(sys_get_temp_dir(), 'backup');

        try {
            $disk = Storage::disk('google');
            $exists = $disk->exists($path);

            if ($exists) {
                file_put_contents($copy, $disk->readStream($path));
            }
        } catch (Throwable $e) {
            report($e);
            unlink($copy);

            return to_route('admin.backups')->with('downloadError', 'failed');
        }

        if (! $exists || ! $this->isEncrypted($copy)) {
            unlink($copy);
            abort_unless($exists, 404);

            return to_route('admin.backups')->with('downloadError', 'unencrypted');
        }

        Log::info("Backup {$file} was downloaded by user {$request->user()->id}.");

        return response()->download($copy, "diva-ac-{$file}", ['Content-Type' => 'application/zip'])->deleteFileAfterSend();
    }

    /** @return list<array{file: string, date: string, size: float}>|null Null when Google Drive does not answer. */
    private function backups(): ?array
    {
        $folder = config('backup.backup.name');

        try {
            // The package hides connection errors, so look for the folder first.
            if (! in_array($folder, Storage::disk('google')->directories(), true)) {
                return [];
            }

            return BackupDestination::create('google', $folder)->backups()
                ->map(fn (Backup $backup) => [
                    'file' => basename($backup->path()),
                    'date' => $backup->date()->toIso8601String(),
                    'size' => $backup->sizeInBytes(),
                ])->values()->all();
        } catch (Throwable $e) {
            report($e);

            return null;
        }
    }

    /** Looks inside the file: the password may have been set after this backup was made. */
    private function isEncrypted(string $path): bool
    {
        $zip = new ZipArchive;

        if ($zip->open($path, ZipArchive::RDONLY) !== true) {
            return false;
        }

        $encrypted = $zip->numFiles > 0;

        for ($i = 0; $i < $zip->numFiles; $i++) {
            $entry = $zip->statIndex($i);
            $isFolder = str_ends_with($entry['name'], '/');

            if (! $isFolder && $entry['encryption_method'] === ZipArchive::EM_NONE) {
                $encrypted = false;
            }
        }

        $zip->close();

        return $encrypted;
    }
}
