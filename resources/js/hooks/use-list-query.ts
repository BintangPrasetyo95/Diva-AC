import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import type { ListFilters } from '@/types/pagination';

/** The list on the page (DataList). */
export const LIST_ID = 'list';

interface Options {
    /** URL of the list page, e.g. '/admin/inventory'. */
    path: string;
    /** Filters echoed by the server for the current view. */
    filters: ListFilters;
    /** Props to reload on each change (the list, `filters`, `stats`). */
    only: string[];
    /** Server defaults; these are omitted from the URL. */
    defaults: { sort: string; dir: 'asc' | 'desc' };
}

interface Query {
    search: string;
    sort: string;
    dir: 'asc' | 'desc';
    filter: string;
    from: string;
    to: string;
    page: number;
}

/** While a year is typed, the field gives 0002, 0020 and 0202 first. */
const isDate = (value: string) => value >= '2000';

/**
 * Keeps a list page's search / filter / dates / sort / page in the URL and reloads
 * only the list props through Inertia. Search is applied 300 ms after typing
 * stops; any change except the page goes back to page 1.
 */
export function useListQuery({ path, filters, only, defaults }: Options) {
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState(filters.sort);
    const [dir, setDir] = useState<'asc' | 'desc'>(filters.dir);
    const [filter, setFilterState] = useState(filters.filter);
    const [from, setFrom] = useState(filters.from ?? '');
    const [to, setTo] = useState(filters.to ?? '');
    const [pagesLoaded, setPagesLoaded] = useState(0);
    const debouncedSearch = useDebounce(search, 300);
    // Search term the server is currently showing (what page links must keep).
    const appliedSearch = useRef(filters.search);

    const visit = useCallback(
        (next: Query, onSuccess?: () => void) => {
            const params: Record<string, string | number> = {};

            if (next.page > 1) {
                params.page = next.page;
            }

            if (next.search) {
                params.search = next.search;
            }

            if (next.filter && next.filter !== 'All') {
                params.filter = next.filter;
            }

            if (isDate(next.from)) {
                params.from = next.from;
            }

            if (isDate(next.to)) {
                params.to = next.to;
            }

            if (next.sort !== defaults.sort || next.dir !== defaults.dir) {
                params.sort = next.sort;
                params.dir = next.dir;
            }

            router.get(path, params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only,
                onSuccess,
            });
        },
        [path, only, defaults.sort, defaults.dir],
    );

    useEffect(() => {
        if (debouncedSearch === appliedSearch.current) {
            return;
        }

        appliedSearch.current = debouncedSearch;
        visit({
            search: debouncedSearch,
            sort,
            dir,
            filter,
            from,
            to,
            page: 1,
        });
    }, [debouncedSearch, sort, dir, filter, from, to, visit]);

    // Start reading at the top of a new page: as cards the list is long.
    useEffect(() => {
        if (pagesLoaded > 0) {
            const list = document.getElementById(LIST_ID);
            list?.scrollIntoView({ block: 'start', behavior: 'instant' });
            list?.focus({ preventScroll: true });
        }
    }, [pagesLoaded]);

    /** Loads page 1 with these changes; the rest stays as it is. */
    const change = (changes: Partial<Query>) =>
        visit({
            search: appliedSearch.current,
            sort,
            dir,
            filter,
            from,
            to,
            page: 1,
            ...changes,
        });

    const setSortConfig = (config: {
        key: string;
        direction: 'asc' | 'desc';
    }) => {
        setSort(config.key);
        setDir(config.direction);
        change({ sort: config.key, dir: config.direction });
    };

    const toggleSort = (key: string) => {
        setSortConfig({
            key,
            direction: key === sort && dir === 'asc' ? 'desc' : 'asc',
        });
    };

    const setFilter = (value: string) => {
        const next = value === 'All' ? '' : value;

        setFilterState(next);
        change({ filter: next });
    };

    const setDate = (side: 'from' | 'to', value: string) => {
        (side === 'from' ? setFrom : setTo)(value);

        if (value === '' || isDate(value)) {
            change({ [side]: value });
        }
    };

    const reset = () => {
        setSearch('');
        setFilterState('');
        setFrom('');
        setTo('');
        change({ search: '', filter: '', from: '', to: '' });
    };

    const goToPage = (page: number) => {
        visit(
            {
                search: appliedSearch.current,
                sort,
                dir,
                filter,
                from,
                to,
                page,
            },
            () => setPagesLoaded((count) => count + 1),
        );
    };

    return {
        search,
        setSearch,
        sortConfig: { key: sort, direction: dir },
        setSortConfig,
        toggleSort,
        filter,
        setFilter,
        dates: { from, to, onChange: setDate },
        reset,
        goToPage,
    };
}
