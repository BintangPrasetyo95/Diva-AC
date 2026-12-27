<?php

namespace App\Support;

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
     * Case-insensitive "contains" search across columns (OR), grouped so it
     * can be combined with other where clauses. The `id` column is matched as text.
     *
     * @param  array<int, string>  $columns
     * @param  Closure(Builder, string): mixed|null  $extra  adds more orWhere clauses; receives the LIKE pattern
     */
    public static function search(Builder $query, array $columns, string $term, ?Closure $extra = null): Builder
    {
        if ($term === '') {
            return $query;
        }

        $like = self::likePattern($term);
        $driver = $query->getConnection()->getDriverName();

        return $query->where(function (Builder $group) use ($columns, $like, $driver, $extra) {
            foreach ($columns as $column) {
                $group->orWhereRaw($column === 'id' ? self::castLike('id', $driver) : self::lowerLike($column), [$like]);
            }

            if ($extra) {
                $extra($group, $like);
            }
        });
    }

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
