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
        $sort = (string) $request->query('sort', '');
        $dir = strtolower((string) $request->query('dir', ''));
        $filter = (string) $request->query('filter', '');

        return [
            'search' => trim((string) $request->query('search', '')),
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

        $like = '%'.addcslashes(mb_strtolower($term), '%_\\').'%';

        return $query->where(function (Builder $group) use ($columns, $like, $extra) {
            foreach ($columns as $column) {
                $expression = $column === 'id' ? 'CAST(id AS VARCHAR(20))' : "LOWER({$column})";
                $group->orWhereRaw("{$expression} LIKE ? ESCAPE '\\'", [$like]);
            }

            if ($extra) {
                $extra($group, $like);
            }
        });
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
