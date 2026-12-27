<?php

namespace App\Actions;

use App\Http\Controllers\DriveImageController;
use App\Models\GalleryItem;
use App\Models\ServiceItem;
use App\Models\Sparepart;
use App\Models\StoreSetting;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class UploadImageAction
{
    /** Folders for uploaded images. Nothing else is served by the image proxy or deleted here. */
    public const FOLDERS = ['gallery', 'spareparts', 'branding', 'services'];

    /**
     * Uploads an image and returns the path to store.
     *
     * To replace an image, save the new path first and then call delete() with the old one,
     * so a failed upload or save never leaves a record without its image.
     *
     * @param  UploadedFile  $file  The uploaded file.
     * @param  string  $folder  The folder to store the image in (one of FOLDERS).
     *
     * @throws ValidationException When Google Drive refuses the file.
     */
    public function execute(UploadedFile $file, string $folder): string
    {
        $path = $file->store($folder, 'google');

        if (! $path) {
            Log::error("Google Drive refused an image upload to {$folder}.");

            throw ValidationException::withMessages(['image' => 'The image could not be stored. Please try again later.']);
        }

        return 'google:'.$path;
    }

    /**
     * Deletes a stored image that no record uses any more. Call it after the record is saved or deleted.
     *
     * A failure is only logged: the record is already gone, and a leftover file must not block the user.
     */
    public function delete(?string $path): void
    {
        $file = str_starts_with((string) $path, 'google:') ? substr($path, 7) : (string) $path;
        $segments = explode('/', $file);

        // Leaves out empty paths, links, the images that ship with the app (/img/...) and a folder itself.
        if (! in_array($segments[0], self::FOLDERS, true) || count($segments) < 2 || array_intersect($segments, ['', '.', '..']) || $this->isInUse($path)) {
            return;
        }

        $diskName = $file === $path ? 'public' : 'google';

        try {
            $disk = Storage::disk($diskName);

            if ($disk->exists($file) && ! $disk->delete($file)) {
                Log::error("Could not delete the image {$file} from the {$diskName} disk. Delete it by hand.");
            }
        } catch (Throwable $e) {
            Log::error("Could not delete the image {$file} from the {$diskName} disk. Delete it by hand.", ['exception' => $e]);
        }

        if ($diskName === 'google') {
            DriveImageController::forget($file);
        }
    }

    /**
     * A deleted part or setting keeps its image, so it can be restored. Deleting a gallery image or a
     * landing page service is meant to delete the image too.
     */
    private function isInUse(string $path): bool
    {
        return GalleryItem::where('image_path', $path)->exists()
            || ServiceItem::where('image', $path)->exists()
            || Sparepart::withTrashed()->where('image', $path)->exists()
            || StoreSetting::withTrashed()->where(fn ($query) => $query->where('logo_path', $path)->orWhere('favicon_path', $path))->exists();
    }
}
