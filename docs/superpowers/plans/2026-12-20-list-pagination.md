# List Pagination Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cars, customers, services, inventory and sparepart-orders pages load 20 rows per page with search, filter and sort done on the server and kept in the URL.

**Architecture:** A small PHP helper (`App\Support\ListQuery`) normalizes `search/sort/dir/filter/page`, applies a case-insensitive multi-column search, and paginates with page clamping. Each index controller applies it and returns the Laravel paginator under the same prop name as before, plus `filters` and `stats`. A shared React hook (`useListQuery`) syncs the controls to the URL through Inertia partial reloads; a shared `PaginationBar` renders the pager.

**Tech Stack:** Laravel 13 (Eloquent `paginate`, SQLite in tests / Postgres in prod), Inertia 3 + React 19 + TypeScript, PHPUnit feature tests.

**Spec:** `docs/superpowers/specs/2026-12-20-list-pagination-design.md`

## Global Constraints

- Page size is exactly 20 (`ListQuery::PER_PAGE`).
- Query-string names: `page`, `search`, `sort`, `dir` (`asc|desc`), `filter` (status/gender). Defaults are omitted from the URL.
- Search is case-insensitive "contains" and covers the same fields the page searches today (listed per task), including the numeric `id` as text.
- Sort keys are whitelisted: exactly the keys the page's header cells pass to `handleSort('<key>')` today. Defaults match today's initial `sortConfig`.
- Stat cards keep their current meaning (over all rows, ignoring search/filter) but come from a `stats` prop.
- Prop names stay as today (`cars`, `customers`, `spareparts`, `services`, `orders`); each becomes a Laravel paginator (`{ data, current_page, last_page, from, to, total, ... }`).
- Out of scope: users, gallery, booking-queue pages; modal dropdown lists (`mobils`, `users`, `mekaniks`, `spareparts`, `customers` option lists) stay fully loaded; create/update/delete flows unchanged.
- No JS test runner exists. Frontend verification is `npx tsc --noEmit`, `npx eslint <changed files>` (the 6 pre-existing `react-hooks/set-state-in-effect` errors elsewhere are known), and `npm run build`.
- Tests use SQLite: use `LOWER()`, `LIKE` and `CAST(... AS ...)` forms that work on both SQLite and Postgres.
- The user commits only on request. The commit steps below mark suggested commit boundaries; run them only if the user has asked for commits, otherwise leave changes uncommitted.
- Soft-deleted rows stay excluded (models already use `SoftDeletes`).

## Review Focus

1. Page beyond the last (e.g. deleting the last row on the last page, or `?page=99`): show the last page, not an empty table.
2. Search text containing LIKE wildcards or quotes (`50%`, `a_b`, `O'Brien`): matched literally, no SQL error.
3. Unknown or malicious `sort`/`dir`/`filter` values (`sort=password`, `dir=sideways`): fall back to defaults/no filter, no error.
4. Rows tied on the sort key (same date, same stock): ordering must be stable across pages, with no row duplicated or skipped (tie-break on `id`).
5. Zero matches and garbage `page` (`abc`, `-1`, `0`): empty result with `total = 0` / page 1, no error.

---

## File Structure

- Create `app/Support/ListQuery.php` — query normalization, search, paginate (one responsibility: list-query plumbing).
- Create `tests/Concerns/BuildsListData.php` — test data builders shared by the pagination tests.
- Create `tests/Feature/Pagination/ListQueryTest.php`, `InventoryListTest.php`, `CustomerListTest.php`, `CarListTest.php`, `ServiceListTest.php`, `SparepartOrderListTest.php`.
- Create `resources/js/types/pagination.ts`, `resources/js/hooks/use-list-query.ts`, `resources/js/components/ui/pagination-bar.tsx`.
- Modify the five controllers and five pages (named per task) and `resources/js/hooks/use-language.tsx` (4 new keys).

---

### Task 1: `ListQuery` helper and test data builders

**Files:**
- Create: `app/Support/ListQuery.php`, `tests/Concerns/BuildsListData.php`
- Test: `tests/Feature/Pagination/ListQueryTest.php`

**Interfaces:**
- Produces (all static on `final class App\Support\ListQuery`):
  - `const PER_PAGE = 20;`
  - `filters(Request $request, array $sortable, string $defaultSort, string $defaultDir = 'asc', array $allowedFilters = []): array` → `['search' => string, 'sort' => string, 'dir' => 'asc'|'desc', 'filter' => string]` (`filter` is `''` unless the request value is in `$allowedFilters`; `search` is trimmed; invalid `sort`/`dir` fall back to defaults).
  - `search(Builder $query, array $columns, string $term, ?Closure $extra = null): Builder` — no-op for empty `$term`; otherwise adds one grouped `where` that ORs `LOWER(col) LIKE ?` for each column (the literal column `id` is matched via `CAST(id AS VARCHAR(20))`), escaping `%`, `_` and `\` in the term; `$extra(Builder $group, string $like)` may add more `orWhere…` clauses (for related-table matches).
  - `paginate(Builder $query, Request $request): LengthAwarePaginator` — `paginate(PER_PAGE)->withQueryString()`; garbage/`<1` page → 1; page beyond last → re-query the last page.
- Test builders in trait `Tests\Concerns\BuildsListData`: `makeAdmin(): User`, `makeCustomer(string $name, array $attrs = []): User` (role customer), `makeCar(User $owner, string $plate, array $attrs = []): Mobil`, `makeMekanik(string $name = 'Budi'): Mekanik`, `makeService(Mobil $car, Mekanik $mekanik, array $attrs = []): Service` (defaults: today's date, `tipe_service` 'Test', status `antri`), `makeSale(array $attrs = []): PenjualanSparepart`, `makeSparepart(string $name, int $stock, array $attrs = []): Sparepart`.

- [ ] **Step 1: Write `ListQueryTest`** with these test names and assertions (use `Sparepart` rows as the query subject; build the `Request` with `Request::create('/x', 'GET', $params)`):
  - `test_filters_whitelists_sort_dir_and_filter`: `filters(req(['sort'=>'password','dir'=>'sideways','filter'=>'bogus']), ['name','stock'], 'name', 'asc', ['Low'])` equals `['search'=>'','sort'=>'name','dir'=>'asc','filter'=>'']`; with `['sort'=>'stock','dir'=>'desc','filter'=>'Low','search'=>'  x ']` returns `sort=stock, dir=desc, filter=Low, search='x'`.
  - `test_search_is_case_insensitive_across_columns_and_matches_id_as_text`: parts "Compressor"/"Evaporator", term `compress` finds 1; term equal to the first row's id finds that row.
  - `test_search_escapes_like_wildcards`: names "50% off" and "5000": term `50%` finds only "50% off"; term `a_b` does not match "aXb".
  - `test_search_extra_closure_is_ored_in`: `$extra` adding `orWhereRaw('LOWER(tipe_sparepart) LIKE ?', [$like])` finds a row only matched by type.
  - `test_paginate_uses_20_per_page_and_clamps_the_page`: 45 rows; `page=2` → 20 items, `last_page` 3; `page=99` → `current_page` 3 with 5 items; `page=abc`, `page=-1`, `page=0` → `current_page` 1.
  - `test_paginate_keeps_query_string_in_links`: request `?search=x&sort=name&page=1` → first `next_page_url` contains `search=x` and `sort=name`.

- [ ] **Step 2: Run** `php artisan test --filter=ListQueryTest` — Expected: FAIL (class `App\Support\ListQuery` not found).

- [ ] **Step 3: Implement `ListQuery` and the `BuildsListData` trait** per the Interfaces block. Use `Str::` helpers only if needed; the LIKE pattern is `'%'.addcslashes(mb_strtolower($term), '%_\\').'%'` with `... LIKE ? ESCAPE '\\'`. For `paginate`, read `page` via `$request->integer('page', 1)`, normalize `<1` to 1, call `$query->paginate(self::PER_PAGE, page: $page)`, and if `$p->currentPage() > $p->lastPage() && $p->lastPage() > 0` call again with `page: $p->lastPage()`; finish with `->withQueryString()`. The paginator's path must come from the request URL (default behaviour).

- [ ] **Step 4: Run** `php artisan test --filter=ListQueryTest` — Expected: PASS.

- [ ] **Step 5: Commit** `git add app/Support tests/Concerns tests/Feature/Pagination && git commit -m "Add ListQuery helper for server-side list pagination"`

---

### Task 2: Shared frontend pieces (types, hook, pager, translations)

**Files:**
- Create: `resources/js/types/pagination.ts`, `resources/js/hooks/use-list-query.ts`, `resources/js/components/ui/pagination-bar.tsx`
- Modify: `resources/js/hooks/use-language.tsx` (add keys `dash_showing`, `dash_of`, `dash_prev`, `dash_next`; ids `Menampilkan`, `dari`, `Sebelumnya`, `Berikutnya`; en `Showing`, `of`, `Previous`, `Next`; same `key: { id, en }` entry style as neighbours)

**Interfaces:**
- Produces in `types/pagination.ts`:
  - `interface Paginated<T> { data: T[]; current_page: number; last_page: number; per_page: number; from: number | null; to: number | null; total: number }`
  - `interface ListFilters { search: string; sort: string; dir: 'asc' | 'desc'; filter: string }`
- Produces `useListQuery(opts: { path: string; filters: ListFilters; only: string[]; defaults: { sort: string; dir: 'asc' | 'desc' } })` returning `{ search: string; setSearch(v: string): void; sort: string; dir: 'asc'|'desc'; toggleSort(key: string): void; filter: string; setFilter(v: string): void; goToPage(page: number): void }`.
  - `search` is local state (typing is instant); changes are applied after `useDebounce(search, 300)`. Sort/filter/search changes request page 1; `goToPage` keeps current filters.
  - Requests use `router.get(path, params, { preserveState: true, preserveScroll: true, replace: true, only })`. `params` omits `page` when 1, omits `search` when empty, `filter` when `''` or `'All'`, and `sort`/`dir` when equal to `defaults`. The initial render (mount) must not issue a request.
  - `toggleSort(key)`: same key flips `dir`; a new key starts at `asc` (same as the pages' current `handleSort`).
- Produces `PaginationBar({ paginator, onPageChange }: { paginator: Pick<Paginated<unknown>, 'current_page'|'last_page'|'from'|'to'|'total'>; onPageChange(page: number): void })` — "Showing {from}–{to} {of} {total}" via `useLanguage().t`; Previous/Next buttons disabled at the ends; numbered buttons for first, last and current ±1 with "…" gaps; the controls are hidden when `last_page <= 1` (the count text stays when `total > 0`). Style with existing `Button` and the red accent used by `DataTable` pages.

- [ ] **Step 1: Add the translation keys, `types/pagination.ts`, the hook and the component** as specified.
- [ ] **Step 2: Verify** `npx tsc --noEmit` exits 0 and `npx eslint resources/js/hooks/use-list-query.ts resources/js/components/ui/pagination-bar.tsx resources/js/types/pagination.ts` prints no errors.
- [ ] **Step 3: Commit** `git add resources/js && git commit -m "Add shared pagination hook, bar and types"`

---

### Task 3: Inventory page (sets the pattern)

**Files:**
- Modify: `app/Http/Controllers/Admin/SparepartController.php` (`index`), `resources/js/pages/inventory.tsx`
- Test: `tests/Feature/Pagination/InventoryListTest.php`

**Interfaces:**
- Consumes: `ListQuery::filters/search/paginate`, `useListQuery`, `PaginationBar`, `Paginated<Sparepart>`.
- Produces: `inventory` page props `spareparts: Paginated<Sparepart>`, `filters: ListFilters`, `stats: { totalItems: int, lowStockItems: int, totalValue: float }`.
- Rules: search columns `nama_sparepart`, `tipe_sparepart`, `id`. `filter` ∈ `Normal` (stock ≥ 5), `Low` (0 < stock < 5), `Out of Stock` (stock = 0). Sort keys = the keys in the page's `handleSort('…')` calls (name→`nama_sparepart`, stock→`stock_sparepart`, price→`harga_sparepart`, id, category→`tipe_sparepart`, plus any others present). Default `name asc`. Always add `->orderBy('id', 'desc')` as the final tie-breaker. Stats: `totalItems` = all rows, `lowStockItems` = rows with 0 < stock < 5, `totalValue` = Σ harga × stock.

- [ ] **Step 1: Write `InventoryListTest`** (admin via `actingAs`, `get(route('inventory', [...]))`, assert with `AssertableInertia`):
  - `test_returns_first_page_of_20_with_totals`: 25 parts → `spareparts.data` has 20, `spareparts.total` 25, `spareparts.last_page` 2, default order is name ascending.
  - `test_search_matches_name_type_and_id_case_insensitively`.
  - `test_status_filter`: stocks 0, 3, 10 → `filter=Low` returns the 3-stock part only; `Out of Stock` the 0 one; `Normal` the 10 one.
  - `test_sort_by_stock_desc_with_stable_tiebreak`: 25 parts all stock 5 plus `sort=stock&dir=desc`: pages 1 and 2 together contain 25 distinct ids.
  - `test_invalid_sort_and_page_fall_back`: `sort=password&dir=x&page=99` → 200, `filters.sort` = `name`, `spareparts.current_page` = last page.
  - `test_wildcard_search_is_literal`: part "50% off", term `50%`.
  - `test_stats_ignore_search_and_filter`: with `search=zzz`, `stats.totalItems` still equals all parts; `lowStockItems` and `totalValue` correct.
  - `test_empty_result`: `search=nomatch` → `total` 0, `data` empty.
- [ ] **Step 2: Run** `php artisan test --filter=InventoryListTest` — Expected: FAIL.
- [ ] **Step 3: Implement the controller `index`** (signature becomes `index(Request $request): Response`).
- [ ] **Step 4: Run** `php artisan test --filter=InventoryListTest` — Expected: PASS.
- [ ] **Step 5: Update `inventory.tsx`:** remove local `searchQuery`/`useDebounce`/`statusFilter`/`sortConfig` state and the `filteredInventory` pipeline; use `useListQuery({ path: '/admin/inventory', filters, only: ['spareparts','filters','stats'], defaults: { sort: 'name', dir: 'asc' } })` (use the Wayfinder route helper if the page already imports one). Map the status dropdown values to `filter` (`All` ↔ `''`). Render `spareparts.data`; read stat cards from `stats`; render `<PaginationBar>` under the table; sort header `handleSort`/`getSortIcon` read `sort`/`dir` from the hook. Keep modals untouched.
- [ ] **Step 6: Verify** `npx tsc --noEmit`, `npx eslint resources/js/pages/inventory.tsx`, `php artisan test`. Expected: tsc 0 errors, no new eslint errors, all tests pass.
- [ ] **Step 7: Commit** `git add app resources tests && git commit -m "Paginate inventory list server-side"`

---

### Task 4: Customers page

**Files:**
- Modify: `app/Http/Controllers/Admin/CustomerController.php` (`index`), `resources/js/pages/customers.tsx`
- Test: `tests/Feature/Pagination/CustomerListTest.php`

**Interfaces:**
- Consumes: as Task 3.
- Produces: `customers` page props `customers: Paginated<Customer>` (rows still include `mobils`), `filters`, `stats: { totalCustomers: int, totalVehicles: int, newThisMonth: int }`.
- Rules: `Pelanggan` query. Search columns `name` (the `nama_pelanggan` accessor reads it), `no_telp`, `email`, `id`. `filter` ∈ `L`, `P` on `jenis_kelamin`. Sort keys: `joined`→`created_at`, `name`→`name`, `id`, `cars`→`mobils_count` via `withCount('mobils')`. Default `joined desc`; tie-break `id desc`. Eager load `mobils` for page rows only. Stats: all customers; vehicles = count of `Mobil` whose owner is a (non-deleted) customer; new this month = customers created within the current calendar month (date range, not `whereMonth`).

- [ ] **Step 1: Write `CustomerListTest`:** paging (25 → 20/total 25), search by name/phone/email/id, `filter=L` vs `P`, `sort=cars&dir=desc` puts the customer with most cars first and `mobils` are loaded, stable tie-break across pages, `sort=bogus` fallback, stats (`totalVehicles`, `newThisMonth` — one customer created last month via `created_at` is excluded), wildcard search literal.
- [ ] **Step 2: Run** `php artisan test --filter=CustomerListTest` — Expected: FAIL.
- [ ] **Step 3: Implement** controller `index(Request $request)`.
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Update `customers.tsx`** like Task 3 (`defaults: { sort: 'joined', dir: 'desc' }`, gender filter ↔ `filter`, stats from `stats`, rows from `customers.data`, `PaginationBar`).
- [ ] **Step 6: Verify** `npx tsc --noEmit`, `npx eslint resources/js/pages/customers.tsx`, `php artisan test`.
- [ ] **Step 7: Commit** `git commit -am "Paginate customers list server-side"` (include new files with `git add`).

---

### Task 5: Cars page

**Files:**
- Modify: `app/Http/Controllers/Admin/CarController.php` (`index`), `resources/js/pages/cars.tsx`
- Test: `tests/Feature/Pagination/CarListTest.php`

**Interfaces:**
- Produces: `cars` page props `cars: Paginated<Mobil>` (rows keep `pelanggan` and `services.spareparts`), `filters`, `stats: { totalCars: int, carsWithService: int }`; the `customers` option list prop is unchanged.
- Rules: search columns `no_polisi`, `merk`, `model`, `id`, plus owner name via `$extra` (`orWhereHas('pelanggan', …name LIKE)`). No `filter`. Sort keys: `date`→`created_at`, `plate`→`no_polisi`, `merk`, `customer`→ owner name (correlated subquery in `orderBy`). Default `date desc`; tie-break `id desc`. Stats: `totalCars` all cars; `carsWithService` = cars having at least one service.

- [ ] **Step 1: Write `CarListTest`:** paging; search by plate, brand, model, id and owner name; `sort=customer&dir=asc` orders by owner name; `sort=plate`; stable tie-break; stats (`carsWithService` counts a car with a service, not one without); fallback for bad sort/page; wildcard literal; owner search finds the car without duplicating rows.
- [ ] **Step 2: Run** `php artisan test --filter=CarListTest` — Expected: FAIL.
- [ ] **Step 3: Implement** controller `index(Request $request)`.
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Update `cars.tsx`** like Task 3 (`defaults: { sort: 'date', dir: 'desc' }`, no `filter`, stats from `stats`, rows from `cars.data`).
- [ ] **Step 6: Verify** `npx tsc --noEmit`, `npx eslint resources/js/pages/cars.tsx`, `php artisan test`.
- [ ] **Step 7: Commit** `Paginate cars list server-side`.

---

### Task 6: Services page

**Files:**
- Modify: `app/Http/Controllers/Admin/ServiceController.php` (`index` only; leave `show` and mutations), `resources/js/pages/services.tsx`
- Test: `tests/Feature/Pagination/ServiceListTest.php`

**Interfaces:**
- Produces: `services` page props `services: Paginated<Service>` (rows keep `mobil.pelanggan`, `mekanik`, `spareparts`, `jasas`), `filters`, `stats: { total: int, pending: int, inProgress: int, completed: int }`; the `mobils`, `mekaniks`, `spareparts`, `users` option lists are unchanged.
- Rules: search = customer name (via `mobil.pelanggan`), `mobil.no_polisi`, `id` (use `$extra` with `orWhereHas`). `filter` ∈ `antri`, `proses`, `selesai`, `batal` on `status_service`. Sort keys: `date`→`tanggal_service`, `customer` (owner name), `id`, `car`→ plate, `mechanic`→ mechanic user name, `status`→`status_service`, `total`→`total_service`; related-table sorts use correlated subqueries in `orderBy` (services whose car/mechanic is missing or soft-deleted must still appear). Default `date desc`; tie-break `id desc`. Stats: counts over all services by status (`pending`=antri, `inProgress`=proses, `completed`=selesai).

- [ ] **Step 1: Write `ServiceListTest`:** paging; search by customer, plate, id; each status filter; `sort=customer`, `sort=mechanic`, `sort=car`, `sort=total` ordering; service whose car was soft-deleted still listed; stable tie-break (25 services same date); stats unaffected by `filter=selesai`; bad sort/page fallback; wildcard literal.
- [ ] **Step 2: Run** `php artisan test --filter=ServiceListTest` — Expected: FAIL.
- [ ] **Step 3: Implement** `index(Request $request)`.
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Update `services.tsx`** like Task 3 (`defaults: { sort: 'date', dir: 'desc' }`, status dropdown ↔ `filter`, `stats` replaces the local `stats` object, rows from `services.data`).
- [ ] **Step 6: Verify** `npx tsc --noEmit`, `npx eslint resources/js/pages/services.tsx`, `php artisan test`.
- [ ] **Step 7: Commit** `Paginate services list server-side`.

---

### Task 7: Sparepart orders page (pager only)

**Files:**
- Modify: `app/Http/Controllers/Admin/PenjualanSparepartController.php` (`index`), `resources/js/pages/spareparts/sell.tsx`
- Test: `tests/Feature/Pagination/SparepartOrderListTest.php`

**Interfaces:**
- Produces: `orders: Paginated<Order>` where each row keeps today's mapped shape (`id, customer_name, customer_phone, address, tanggal_penjualan, total_harga, status, created_at, items[]`); apply the mapping with `->through(...)` so paginator metadata is preserved. `spareparts` option list unchanged. No search/sort/filter on this page (it has none today); order stays `created_at desc`, tie-break `id desc`.

- [ ] **Step 1: Write `SparepartOrderListTest`:** 25 orders → 20 rows, `total` 25, rows keep `items` shape; `page=2` returns the remaining 5 with no overlap; `page=99` clamps to last page.
- [ ] **Step 2: Run** `php artisan test --filter=SparepartOrderListTest` — Expected: FAIL.
- [ ] **Step 3: Implement** `index(Request $request)` using `ListQuery::paginate`.
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Update `sell.tsx`:** read `orders.data`, show the empty state when `orders.data.length === 0`, render `<PaginationBar>`, and use `useListQuery({ path: '/admin/spareparts/sell', filters: { search: '', sort: '', dir: 'desc', filter: '' }, only: ['orders'], defaults: { sort: '', dir: 'desc' } }).goToPage`.
- [ ] **Step 6: Verify** `npx tsc --noEmit`, `npx eslint resources/js/pages/spareparts/sell.tsx`, `php artisan test`.
- [ ] **Step 7: Commit** `Paginate sparepart orders server-side`.

---

### Task 8: Whole-feature verification

**Files:** none (fix anything the checks find in the owning task's files).

- [ ] **Step 1: Run** `php artisan test` — Expected: all tests pass (prior 44 plus the new pagination tests).
- [ ] **Step 2: Run** `npx tsc --noEmit && npm run build` — Expected: no type errors, build succeeds.
- [ ] **Step 3: Run** `npx eslint .` — Expected: only the 6 pre-existing `react-hooks/set-state-in-effect` errors and 9 `exhaustive-deps` warnings; nothing new.
- [ ] **Step 4: Run** `vendor/bin/pint --test app tests routes` — Expected: pass (run `vendor/bin/pint` on the new files if not).
- [ ] **Step 5: Hand-check list for the user** (needs their Postgres data): type in a page's search box (rows update after ~300 ms, URL gains `?search=`, page resets to 1); change a filter and sort; go to page 2, edit a row and save (stays on page 2 with filters); delete the only row on the last page (lands on the new last page); browser back/forward restores the earlier view; stat cards unchanged while searching.
