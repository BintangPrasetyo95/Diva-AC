<?php

namespace Tests\Feature\Backup;

use Google\Client;
use Google\Service\Drive;
use GuzzleHttp\Client as HttpClient;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Promise\Create;
use GuzzleHttp\Psr7\Response;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;
use League\Flysystem\Filesystem;
use Masbug\Flysystem\GoogleDriveAdapter;
use Psr\Http\Message\RequestInterface;
use RuntimeException;
use Spatie\Backup\BackupDestination\BackupDestination;
use Spatie\Backup\Events\BackupZipWasCreated;
use Tests\TestCase;

/**
 * Runs the real Drive adapter against an in-memory imitation of the Drive API. A faked local disk
 * cannot show these cases: it lists a missing folder as empty, while Drive reports an error.
 */
class DriveFolderTest extends TestCase
{
    /** @var array<string, array<string, mixed>> */
    private array $files = [];

    protected function setUp(): void
    {
        parent::setUp();

        config(['logging.default' => 'null']);
    }

    private function useFakeDrive(?string $root = null): void
    {
        $client = new Client;
        $client->setAccessToken(['access_token' => 'test', 'expires_in' => 3600, 'created' => time()]);
        $client->setHttpClient(new HttpClient([
            'handler' => new HandlerStack(fn (RequestInterface $request) => Create::promiseFor($this->answer($request))),
        ]));

        $adapter = new GoogleDriveAdapter(new Drive($client), $root);
        Storage::set('google', new FilesystemAdapter(new Filesystem($adapter), $adapter));
    }

    private function answer(RequestInterface $request): Response
    {
        $path = $request->getUri()->getPath();
        $json = ['Content-Type' => 'application/json'];

        if ($request->getMethod() === 'POST' && $path === '/drive/v3/files') {
            $file = json_decode((string) $request->getBody(), true);
            $file += ['id' => 'id-'.(count($this->files) + 1), 'createdTime' => now()->toRfc3339String(), 'modifiedTime' => now()->toRfc3339String()];

            return new Response(200, $json, json_encode($this->files[$file['id']] = $file));
        }

        if ($path === '/batch/drive/v3') {
            preg_match_all('/Content-ID: (\S+).*?GET \S+\?(\S+) HTTP/s', (string) $request->getBody(), $parts, PREG_SET_ORDER);
            $body = '';

            foreach ($parts as [, $id, $query]) {
                parse_str($query, $query);
                preg_match('/"([^"]*)" in parents/', $query['q'], $parent);
                $found = array_filter($this->files, fn (array $file): bool => in_array($parent[1], $file['parents'], true));
                $body .= "--b\r\nContent-Type: application/http\r\nContent-ID: response-{$id}\r\n\r\nHTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n".json_encode(['files' => array_values($found)])."\r\n";
            }

            return new Response(200, ['Content-Type' => 'multipart/mixed; boundary=b'], "{$body}--b--");
        }

        throw new RuntimeException("Unexpected request: {$request->getMethod()} {$request->getUri()}");
    }

    public function test_the_backup_folder_is_created_once_because_drive_refuses_a_missing_one(): void
    {
        $this->useFakeDrive();
        $name = config('backup.backup.name');
        $this->assertFalse(BackupDestination::create('google', $name)->isReachable());

        event(new BackupZipWasCreated('unused.zip'));

        $this->assertTrue(BackupDestination::create('google', $name)->isReachable());
        $this->assertSame([$name], array_column($this->files, 'name'));

        // The next night, in a new process.
        $this->useFakeDrive();
        event(new BackupZipWasCreated('unused.zip'));

        $this->assertTrue(BackupDestination::create('google', $name)->isReachable());
        $this->assertCount(1, $this->files);
    }

    public function test_the_folder_setting_is_a_name_and_not_a_drive_id(): void
    {
        // Documents how the adapter reads GOOGLE_DRIVE_FOLDER_ID; see .env.example.
        $this->files['real-folder-id'] = [
            'id' => 'real-folder-id', 'name' => 'Diva', 'parents' => ['root'], 'mimeType' => GoogleDriveAdapter::DIRMIME,
            'createdTime' => now()->toRfc3339String(), 'modifiedTime' => now()->toRfc3339String(),
        ];

        $this->useFakeDrive('Diva');
        $this->assertCount(1, $this->files);

        $this->useFakeDrive('real-folder-id');
        $this->assertSame(['Diva', 'real-folder-id'], array_column($this->files, 'name'));
    }
}
