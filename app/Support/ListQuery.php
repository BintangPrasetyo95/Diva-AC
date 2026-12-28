<?php

namespace App\Support;

use Carbon\Carbon;
use Closure;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

/**
 * Plumbing shared by the server-side paginated admin lists:
 * query-string normalization, case-insensitive search and page clamping.
 */
final class ListQuery
{
    public const PER_PAGE = 20;

    /**
     * Normalize search/sort/dir/filter from the request.
     *
     * @param  array<int, string>  $sortable  whitelisted sort keys
     * @param  array<int, string>  $allowedFilters  whitelisted filter values
     * @return array{search: string, sort: string, dir: string, filter: string}
     */
    public static function filters(
        Request $request,
        array $sortable,
        string $defaultSort,
        string $defaultDir = 'asc',
        array $allowedFilters = [],
    ): array {
        $sort = self::text($request, 'sort');
        $dir = strtolower(self::text($request, 'dir'));
        $filter = self::text($request, 'filter');

        return [
            'search' => trim(self::text($request, 'search')),
            'sort' => in_array($sort, $sortable, true) ? $sort : $defaultSort,
            'dir' => in_array($dir, ['asc', 'desc'], true) ? $dir : $defaultDir,
            'filter' => in_array($filter, $allowedFilters, true) ? $filter : '',
        ];
    }

    /**
     * The date range of the request, as Y-m-d; '' for a side that is missing or not a date.
     *
     * @return array{from: string, to: string}
     */
    public static function dates(Request $request): array
    {
        return array_map(function (string $key) use ($request) {
            $value = self::text($request, $key);

            return Carbon::hasFormat($value, 'Y-m-d') ? $value : '';
        }, ['from' => 'from', 'to' => 'to']);
    }

    /**
     * Keep the rows of the date range, both days included. Works for date and time columns.
     *
     * @param  array{from: string, to: string}  $dates
     */
    public static function between(Builder $query, string $column, array $dates): Builder
    {
        return $query
            ->when($dates['from'], fn ($rows, $from) => $rows->where($column, '>=', $from))
            ->when($dates['to'], fn ($rows, $to) => $rows->where($column, '<', Carbon::parse($to)->addDay()->toDateString()));
    }

    /**
     * Case-insensitive "contains" search. Every word must be found in one of the
     * columns, so "budi avanza" finds Budi's Avanza. Grouped so it
     * can be combined with other where clauses. The `id` column is matched as text;
     * written as on the pages (SRV-12, #12) it finds only that number.
     *
     * @param  array<int, string>  $columns
     * @param  Closure(Builder, string): mixed|null  $extra  adds more orWhere clauses; receives the LIKE pattern of one word
     */
    public static function search(Builder $query, array $columns, string $term, ?Closure $extra = null): Builder
    {
        $driver = $query->getConnection()->getDriverName();

        foreach (preg_split('/\s+/u', $term, -1, PREG_SPLIT_NO_EMPTY) ?: [] as $word) {
            if (in_array('id', $columns, true) && preg_match('/^(?:srv-|#)(\d{1,18})$/i', $word, $number)) {
                $query->where('id', $number[1]);

                continue;
            }

            $like = self::likePattern($word);

            $query->where(function (Builder $group) use ($columns, $like, $driver, $extra) {
                foreach ($columns as $column) {
                    $group->orWhereRaw($column === 'id' ? self::castLike('id', $driver) : self::lowerLike($column), [$like]);
                }

                if ($extra) {
                    $extra($group, $like);
                }
            });
        }

        return $query;
    }

    /** Phone numbers contain nearly every short number: "12" should find record 12, not half of the list. */
    public static function canBePhone(string $like): bool
    {
        return mb_strlen($like) >= 6; // 4 characters between the % signs
    }

    /** License plate without its spaces: people type both "BE 1234 AA" and "BE1234AA". */
    public const PLATE = "REPLACE(no_polisi, ' ', '')";

    /** Escape character for LIKE patterns ('!' rather than a backslash, which some drivers mis-scan inside quotes). */
    private const LIKE_ESCAPE = '!';

    /** Pattern for `lowerLike()`/`castLike()` clauses: contains-match, lowercased, wildcards escaped. */
    public static function likePattern(string $term): string
    {
        return '%'.preg_replace('/[%_!]/', '!$0', mb_strtolower($term)).'%';
    }

    /** SQL fragment `LOWER(col) LIKE ? ESCAPE '!'`; bind `likePattern($term)`. */
    public static function lowerLike(string $column): string
    {
        return "LOWER({$column}) LIKE ? ESCAPE '".self::LIKE_ESCAPE."'";
    }

    private static function castLike(string $column, string $driver): string
    {
        // MySQL cannot cast to VARCHAR, and PostgreSQL pads CHAR(20) with spaces.
        $type = in_array($driver, ['mysql', 'mariadb'], true) ? 'CHAR(20)' : 'VARCHAR(20)';

        return "CAST({$column} AS {$type}) LIKE ? ESCAPE '".self::LIKE_ESCAPE."'";
    }

    /** A query-string value as a string; arrays (`?sort[]=a`) and missing values become ''. */
    private static function text(Request $request, string $key): string
    {
        $value = $request->query($key);

        return is_string($value) ? $value : '';
    }

    /**
     * Paginate with PER_PAGE rows, keep the request's query string in page links, and
     * show the last page when the requested page is past the end.
     */
    public static function paginate(Builder $query, Request $request): LengthAwarePaginator
    {
        $page = max(1, $request->integer('page', 1));

        $paginator = $query->paginate(self::PER_PAGE, page: $page);

        if ($paginator->lastPage() > 0 && $paginator->currentPage() > $paginator->lastPage()) {
            $paginator = $query->paginate(self::PER_PAGE, page: $paginator->lastPage());
        }

        return $paginator->appends($request->query());
    }
}
