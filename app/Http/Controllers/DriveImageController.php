<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DriveImageController extends Controller
{
    /** Folders UploadImageAction writes to; nothing else in the Drive folder is served. */
    private const ALLOWED_FOLDERS = ['gallery', 'spareparts', 'branding', 'services'];

    private const TTL_DAYS = 7;

    /**
     * Public proxy for images stored on Google Drive.
     *
     * Uploaded files get unique hashed names and are never overwritten, so a
     * path always maps to the same bytes. Each image is fetched from Drive once,
     * kept on the local disk, and served from there afterwards (instead of three
     * Drive API calls per request).
     */
    public function show(string $path): BinaryFileResponse
    {
        $segments = explode('/', $path);

        if (! in_array($segments[0], self::ALLOWED_FOLDERS, true) || in_array('..', $segments, true)) {
            abort(404);
        }

        $hash = sha1($path);
        $local = Storage::disk('local');
        $file = "drive-cache/{$hash}";
        $mimeKey = "drive-image-mime:{$hash}";

        $mimeType = Cache::get($mimeKey);

        if (! $mimeType || ! $local->exists($file)) {
            $disk = Storage::disk('google');

            if (! $disk->exists($path)) {
                abort(404);
            }

            $mimeType = $disk->mimeType($path);

            if (! is_string($mimeType) || ! str_starts_with($mimeType, 'image/') || $mimeType === 'image/svg+xml') {
                abort(404);
            }

            $local->put($file, $disk->get($path));
            Cache::put($mimeKey, $mimeType, now()->addDays(self::TTL_DAYS));
        }

        return response()->file($local->path($file), [
            'Content-Type' => $mimeType,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age='.(self::TTL_DAYS * 86400).', immutable',
        ]);
    }
}
