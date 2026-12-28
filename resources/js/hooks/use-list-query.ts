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
    page: number;
}

/**
 * Keeps a list page's search / filter / sort / page in the URL and reloads
 * only the list props through Inertia. Search is applied 300 ms after typing
 * stops; any change to search, filter or sort goes back to page 1.
 */
export function useListQuery({ path, filters, only, defaults }: Options) {
    const [search, setSearch] = useState(filters.search);
    const [sort, setSort] = useState(filters.sort);
    const [dir, setDir] = useState<'asc' | 'desc'>(filters.dir);
    const [filter, setFilterState] = useState(filters.filter);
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
        visit({ search: debouncedSearch, sort, dir, filter, page: 1 });
    }, [debouncedSearch, sort, dir, filter, visit]);

    // Start reading at the top of a new page: as cards the list is long.
    useEffect(() => {
        if (pagesLoaded > 0) {
            const list = document.getElementById(LIST_ID);
            list?.scrollIntoView({ block: 'start', behavior: 'instant' });
            list?.focus({ preventScroll: true });
        }
    }, [pagesLoaded]);

    const setSortConfig = (config: {
        key: string;
        direction: 'asc' | 'desc';
    }) => {
        setSort(config.key);
        setDir(config.direction);
        visit({
            search: appliedSearch.current,
            sort: config.key,
            dir: config.direction,
            filter,
            page: 1,
        });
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
        visit({
            search: appliedSearch.current,
            sort,
            dir,
            filter: next,
            page: 1,
        });
    };

    const goToPage = (page: number) => {
        visit({ search: appliedSearch.current, sort, dir, filter, page }, () =>
            setPagesLoaded((count) => count + 1),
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
        goToPage,
    };
}
