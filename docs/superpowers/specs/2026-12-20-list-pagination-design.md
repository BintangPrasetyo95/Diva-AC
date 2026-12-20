# Server-side pagination for admin list pages — design

Status: approved by the user in conversation (2026-12-20).

## Intent
Keep the admin list pages fast as data grows. Today each page loads every row (with eager-loaded relations) and searches, filters and sorts in the browser.

## Goals
- Cars, customers, services, inventory and sparepart orders (`spareparts/sell`) show one page of 20 rows at a time.
- Search, filter and sort run on the server and live in the URL (`?page=2&search=toyota&sort=plate&dir=asc&status=selesai`), so back/forward/refresh keep the view.
- Every stat card on these pages keeps its current meaning (computed over ALL rows, unaffected by search/filter) but is computed server-side, so it stays correct across pages: services (total, queue, process, done), cars (total, with service history), customers (total, vehicles, new this month), inventory (total items, low stock, total stock value). *(Extended from the original "services counts" line after finding the other pages compute stats from the full list too.)*
- One shared pagination bar component (Previous / Next / page numbers).
- Keep the existing 300 ms search debounce and current visual style.

## Non-goals
- Users, gallery and booking-queue pages (small, staff-only lists).
- Modal dropdown lists (`mobils`, `users`, `mekaniks`, `spareparts` in the service/car forms) stay fully loaded; limiting them is a separate change.
- Infinite scroll, per-page size selector.

## Anti-goals
- Search/filter/sort results must match what the current client-side logic returns (same fields searched, same filter values, same default order).
- No change to create/update/delete flows; after a mutation the user stays on the same filtered page.

## Approaches considered
1. **Browser-only slicing** — trivial, but the server still loads and ships every row; does not address growth. Rejected.
2. **Server-side `paginate()` + query-string state (chosen)** — Laravel `paginate()->withQueryString()`, Inertia `router.get(..., { preserveState, replace })` with partial reload of the list props.
3. **Inertia infinite-scroll / merge props** — different UX than a table with pages; not asked for.

## Design (builder decisions)
- Backend: each index action reads `page`, `search`, `sort`, `dir` and the page-specific filter, applies them to the query (whitelisting sortable columns), and returns `paginate(20)->withQueryString()` plus the echoed filters. Searching spans the same fields the page searches today, including related records (e.g. car → owner name) via `whereHas`/joins.
- Services page: add counts per status via one grouped count query.
- Frontend: a shared `Pagination` component and a small hook that syncs search/filter/sort/page to the URL via Inertia router (debounced for search, reset to page 1 when search/filter/sort change).
- Tests: feature tests per endpoint for paging, search, filter and sort; status counts for services.

## Left to the builder
Exact query-string names, how each page's current client-side filter fields map to SQL, and whether a shared trait/helper for sort whitelisting is worthwhile.
