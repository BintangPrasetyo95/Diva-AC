<?php

namespace Tests\Feature\Pagination;

use App\Models\Sparepart;
use App\Support\ListQuery;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Tests\Concerns\BuildsListData;
use Tests\TestCase;

class ListQueryTest extends TestCase
{
    use BuildsListData;
    use RefreshDatabase;

    private function req(array $params = []): Request
    {
        return Request::create('/x', 'GET', $params);
    }

    public function test_filters_whitelists_sort_dir_and_filter(): void
    {
        $bad = ListQuery::filters($this->req(['sort' => 'password', 'dir' => 'sideways', 'filter' => 'bogus']), ['name', 'stock'], 'name', 'asc', ['Low']);
        $this->assertSame(['search' => '', 'sort' => 'name', 'dir' => 'asc', 'filter' => ''], $bad);

        $good = ListQuery::filters($this->req(['sort' => 'stock', 'dir' => 'desc', 'filter' => 'Low', 'search' => '  x ']), ['name', 'stock'], 'name', 'asc', ['Low']);
        $this->assertSame(['search' => 'x', 'sort' => 'stock', 'dir' => 'desc', 'filter' => 'Low'], $good);
    }

    public function test_search_is_case_insensitive_across_columns_and_matches_id_as_text(): void
    {
        $a = $this->makeSparepart('Compressor', 1, ['tipe_sparepart' => 'AC']);
        $this->makeSparepart('Evaporator', 1, ['tipe_sparepart' => 'AC']);

        $byName = ListQuery::search(Sparepart::query(), ['nama_sparepart', 'tipe_sparepart'], 'compress')->get();
        $this->assertCount(1, $byName);

        $byType = ListQuery::search(Sparepart::query(), ['nama_sparepart', 'tipe_sparepart'], 'ac')->get();
        $this->assertCount(2, $byType);

        $byId = ListQuery::search(Sparepart::query(), ['nama_sparepart', 'id'], (string) $a->id)->get();
        $this->assertTrue($byId->contains('id', $a->id));
    }

    public function test_search_needs_every_word_but_in_any_column(): void
    {
        $this->makeSparepart('Compressor Avanza', 1, ['tipe_sparepart' => 'Denso']);
        $this->makeSparepart('Compressor Innova', 1, ['tipe_sparepart' => 'Sanden']);

        $search = fn (string $term) => ListQuery::search(Sparepart::query(), ['nama_sparepart', 'tipe_sparepart'], $term)->count();

        $this->assertSame(1, $search('denso  compressor'));
        $this->assertSame(0, $search('sanden avanza'));
        $this->assertSame(2, $search('   '));
    }

    public function test_dates_accept_only_real_dates(): void
    {
        $this->assertSame(['from' => '2026-12-01', 'to' => ''], ListQuery::dates($this->req(['from' => '2026-12-01', 'to' => '2026-13-45'])));
        $this->assertSame(['from' => '', 'to' => ''], ListQuery::dates($this->req(['from' => ['x'], 'to' => "1' OR 1=1"])));
    }

    public function test_search_escapes_like_wildcards(): void
    {
        $this->makeSparepart('50% off', 1);
        $this->makeSparepart('5000', 1);
        $this->makeSparepart('aXb', 1);
        $this->makeSparepart('a_b', 1);
        $this->makeSparepart("O'Brien's", 1);

        $pct = ListQuery::search(Sparepart::query(), ['nama_sparepart'], '50%')->pluck('nama_sparepart')->all();
        $this->assertSame(['50% off'], $pct);

        $under = ListQuery::search(Sparepart::query(), ['nama_sparepart'], 'a_b')->pluck('nama_sparepart')->all();
        $this->assertSame(['a_b'], $under);

        $quote = ListQuery::search(Sparepart::query(), ['nama_sparepart'], "o'brien")->pluck('nama_sparepart')->all();
        $this->assertSame(["O'Brien's"], $quote);
    }

    public function test_search_extra_closure_is_ored_in(): void
    {
        $this->makeSparepart('Alpha', 1, ['tipe_sparepart' => 'Zebra']);
        $this->makeSparepart('Beta', 1, ['tipe_sparepart' => 'Other']);

        $rows = ListQuery::search(
            Sparepart::query(),
            ['nama_sparepart'],
            'zebra',
            fn ($group, string $like) => $group->orWhereRaw(ListQuery::lowerLike('tipe_sparepart'), [$like]),
        )->pluck('nama_sparepart')->all();

        $this->assertSame(['Alpha'], $rows);
    }

    public function test_paginate_uses_20_per_page_and_clamps_the_page(): void
    {
        foreach (range(1, 45) as $i) {
            $this->makeSparepart("Part {$i}", 1);
        }

        $second = ListQuery::paginate(Sparepart::query()->orderBy('id'), $this->req(['page' => 2]));
        $this->assertCount(20, $second->items());
        $this->assertSame(3, $second->lastPage());

        $past = ListQuery::paginate(Sparepart::query()->orderBy('id'), $this->req(['page' => 99]));
        $this->assertSame(3, $past->currentPage());
        $this->assertCount(5, $past->items());

        foreach (['abc', '-1', '0'] as $garbage) {
            $p = ListQuery::paginate(Sparepart::query()->orderBy('id'), $this->req(['page' => $garbage]));
            $this->assertSame(1, $p->currentPage(), "page={$garbage}");
        }
    }

    public function test_paginate_keeps_query_string_in_links(): void
    {
        foreach (range(1, 25) as $i) {
            $this->makeSparepart("Part {$i}", 1);
        }

        $p = ListQuery::paginate(Sparepart::query()->orderBy('id'), $this->req(['search' => 'x', 'sort' => 'name', 'page' => 1]));

        $this->assertStringContainsString('search=x', $p->nextPageUrl());
        $this->assertStringContainsString('sort=name', $p->nextPageUrl());
    }

    public function test_filters_ignore_array_query_values(): void
    {
        $filters = ListQuery::filters(
            $this->req(['sort' => ['a'], 'dir' => ['x'], 'filter' => ['y'], 'search' => ['b']]),
            ['name'],
            'name',
            'asc',
            ['Low'],
        );

        $this->assertSame(['search' => '', 'sort' => 'name', 'dir' => 'asc', 'filter' => ''], $filters);
    }

    public function test_search_sql_does_not_use_a_backslash_escape(): void
    {
        $sql = ListQuery::search(Sparepart::query(), ['nama_sparepart', 'id'], 'x')->toSql();

        $this->assertStringNotContainsString('\\', $sql);
        $this->assertStringContainsString("ESCAPE '!'", $sql);
    }
}
