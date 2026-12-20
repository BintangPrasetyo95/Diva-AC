<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DriveImageTest extends TestCase
{
    // 1x1 transparent PNG
    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('google');
        Storage::fake('local');
        Cache::flush();
    }

    public function test_it_serves_an_allowed_image_and_then_serves_it_from_the_local_cache(): void
    {
        Storage::disk('google')->put('gallery/a.png', base64_decode(self::PNG));

        $first = $this->get(route('drive.image', ['path' => 'gallery/a.png']));
        $first->assertOk();
        $this->assertSame('image/png', $first->headers->get('Content-Type'));
        $this->assertStringContainsString('immutable', $first->headers->get('Cache-Control'));

        // Gone from Drive, still served from the local copy.
        Storage::disk('google')->delete('gallery/a.png');

        $this->get(route('drive.image', ['path' => 'gallery/a.png']))->assertOk();
    }

    public function test_it_rejects_folders_outside_the_allowlist_and_non_images(): void
    {
        Storage::disk('google')->put('backups/dump.png', base64_decode(self::PNG));
        Storage::disk('google')->put('gallery/notes.txt', 'secret');
        Storage::disk('google')->put('gallery/logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>');

        $this->get('/drive-image/backups/dump.png')->assertNotFound();
        $this->get('/drive-image/gallery/notes.txt')->assertNotFound();
        $this->get('/drive-image/gallery/logo.svg')->assertNotFound();
        $this->get('/drive-image/gallery/../backups/dump.png')->assertNotFound();
        $this->get('/drive-image/gallery/missing.png')->assertNotFound();
    }
}
