<?php

namespace Tests\Unit;

use App\Models\Sparepart;
use App\Support\ListQuery;
use Illuminate\Database\Connection;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\MariaDbConnection;
use Illuminate\Database\MySqlConnection;
use Illuminate\Database\PostgresConnection;
use Illuminate\Database\SQLiteConnection;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** The SQL of the list search on each database, without connecting to one. */
class ListQuerySqlTest extends TestCase
{
    /** @return array<string, array{class-string<Connection>, string, string}> */
    public static function drivers(): array
    {
        return [
            'mysql' => [MySqlConnection::class, 'mysql', 'CAST(id AS CHAR(20))'],
            'mariadb' => [MariaDbConnection::class, 'mariadb', 'CAST(id AS CHAR(20))'],
            'pgsql' => [PostgresConnection::class, 'pgsql', 'CAST(id AS VARCHAR(20))'],
            'sqlite' => [SQLiteConnection::class, 'sqlite', 'CAST(id AS VARCHAR(20))'],
        ];
    }

    #[DataProvider('drivers')]
    public function test_the_id_is_matched_as_text(string $class, string $driver, string $cast): void
    {
        $connection = new $class(fn () => $this->fail('Tried to connect to a database.'), 'test', '', ['driver' => $driver]);
        $query = (new Builder($connection->query()))->setModel(new Sparepart);

        ListQuery::search($query, ['nama_sparepart', 'id'], '1%');

        $this->assertStringContainsString("(LOWER(nama_sparepart) LIKE ? ESCAPE '!' or {$cast} LIKE ? ESCAPE '!')", $query->toSql());
        $this->assertSame(['%1!%%', '%1!%%'], $query->getBindings());
    }
}
