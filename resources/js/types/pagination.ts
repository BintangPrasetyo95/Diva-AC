/** Shape of a Laravel LengthAwarePaginator as serialized by Inertia. */
export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    from: number | null;
    to: number | null;
    total: number;
}

/** Search/sort/filter state echoed back by the server (see App\Support\ListQuery::filters). */
export interface ListFilters {
    search: string;
    sort: string;
    dir: 'asc' | 'desc';
    filter: string;
}
