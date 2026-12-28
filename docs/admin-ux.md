# Admin UX rules

For everyone who changes an admin page. The admin pages must work on every screen size and be comfortable for people aged 30 and over, also with reading glasses, on a phone, or while busy with a customer.

Public pages (home, booking, spare parts, login, register) have their own look. Do not use these parts there.

The admin layout, with the dialogs and the save guard, is loaded together with the first admin page (`resolve` in `resources/js/app.tsx`), so public pages stay small. A new public page must be in `PUBLIC_PAGES` there. Do not import admin parts in `app.tsx`, `components/ui/sonner.tsx` or a public page.

## Rules

1. **Text**: 16px for main text and fields, never below 14px. No long all-caps or wide-spaced labels.
2. **Contrast**: text at least 4.5:1, borders of fields and buttons at least 3:1, in light and dark mode. Use the colours below.
3. **Controls**: at least 48px high, 8px apart, with a visible keyboard focus. Icon and word together; only Close (X) and the menu may be an icon alone, with a translated `aria-label`.
4. **Every width from 320 to 1920px**: no sideways scrolling, no hidden columns or actions. Lists turn into cards where the table does not fit.
5. **Forms**: visible label, "(wajib)" or "(opsional)", format hint before saving. One column on phones. Never clear what was typed.
6. **Errors**: check on Save, not while typing. Message beside the field, summary on top, focus on the first wrong field.
7. **Dialogs**: full screen on phones, Save always visible, Escape works, ask before throwing away typed data. Never `window.confirm`.
8. **Deleting, cancelling, paying**: name the item and what happens next. The button says the verb ("Hapus"), not "Ya".
9. **Feedback**: the button shows it is busy; a message in the chosen language stays for 7 seconds, above the Save bar.
10. **Fewer choices**: one red main button per screen. The main row action is visible, the rest is under "Lainnya". Deleting is always under "Lainnya".
11. **Language**: every visible text goes through `t()` with everyday Indonesian and English.

## Colours and sizes

| Class | Use |
| --- | --- |
| `text-ink`, `text-ink-soft` | main and secondary text (do not add opacity) |
| `bg-panel`, `bg-soft` | cards and dialogs; table head and hover |
| `border-line` | dividers only, too pale for a control |
| `border-control` | borders of fields and buttons |
| `text-danger`, `border-danger` | errors |

They change with dark mode by themselves (`resources/css/app.css`).

Buttons: `<Button variant="brand" size="touch">` for the main action, `variant="quiet"` for the others, `size="touch-icon"` for an icon alone. Always set `type="button"` unless it submits.

`admin:` is a CSS variant that applies only where the admin layout is on the page. It is for parts shared with public pages (toasts, `SearchableSelect`).

## Parts

The inventory page (`pages/inventory.tsx`, `InventoryFormModal.tsx`) uses most of them. `ServiceFormModal.tsx` shows the rest: choices, lines and a total.

### Form in a dialog

```tsx
<Modal
    isOpen={isOpen}
    onClose={onClose}
    title={t('inv_edit')}
    isDirty={isDirty}
    onSubmit={save} // adds Batal and Simpan, always visible
    processing={processing} // spinner, no double save, cannot be closed; always pass it
>
    <ErrorSummary errors={errors} labels={labels} />
    <Field label={labels.name} required hint={t('...')} error={errors.name}>
        {(control) => (
            <Input {...control} value={data.name} onChange={...} />
        )}
    </Field>
</Modal>
```

- `Field` passes `id`, `className` and the `aria-*` props. Spread them on `Input`, `textarea`, `select`, `SearchableSelect`, `MoneyInput` or `FileInput`. Leave `required` out for search and filter fields.
- `ErrorSummary` moves the focus whenever `errors` is a new object, so do not call `clearErrors()` while someone types. `labels` maps field names to labels.
- `translateError` (`lib/form-error.ts`) turns Laravel's English messages into plain sentences. `Field` and `ErrorSummary` call it. Only whole, known sentences are translated; every other message is shown as it is. Add a rule there when you use a new kind of validation.
- A check in the browser, only for what the server lets through, uses the same English sentences: `clearErrors()`, then one `setError({ field: 'The time field is required.' })` for all fields. See the opening hours in `workshop-settings.tsx`.
- Fill the form with `useFillForm` (`hooks/use-fill-form.ts`) when the dialog opens. It sets the values and the defaults together, so an untouched form does not ask about unsaved changes, and it does not fill the form again after a failed save.
- The form and its defaults share the arrays and objects inside the values: change a line by replacing it (`{ ...line, qty }`), never in place, or the form does not notice the change.
- Send another shape than the form has (numbers, capitals, no hidden fields) with `transform`, not with effects.
- `summary` is text that stays visible beside Save, such as the total of a service.
- `submitLabel` is the verb on the Save button when it is not "Simpan".
- Own buttons: pass `footer`. A Cancel button there is `<CloseButton>` from Headless UI, which also asks about unsaved changes.
- `Modal` is built on Headless UI because `SearchableSelect` is too. The list of a Radix `Select` or menu opens outside the dialog; do not put one inside it.

### Form on a page

```tsx
<ListPage title={...} description={...}>
    <PageForm onSubmit={save} isDirty={isDirty} processing={processing} errors={errors} labels={labels}>
        <Panel title={t('shop_contact')}>...fields...</Panel>
    </PageForm>
</ListPage>
```

- For long pages, such as the workshop settings. `PageForm` keeps Save in view at the bottom, shows `ErrorSummary`, and asks before someone leaves with unsaved changes: links, logout, browser back and forward, closing the tab.
- The question comes from `useLeaveGuard(isDirty)` (`hooks/use-leave-guard.ts`); a page without `PageForm` can use it alone. Browser back works only because `startHistoryGuard()` runs before `createInertiaApp` in `app.tsx`; keep that order. It uses the Navigation API to come back without adding to the history; older browsers without it do not ask on back and forward.
- After a save the form must not stay "changed": check that `isDirty` becomes false.
- A short form (profile, password) is a `form` in a `Panel` with `ErrorSummary` and its own button.

### Money

```tsx
<MoneyInput {...control} value={data.price} onChange={(price) => setData('price', price)} />
```

Use it for every price. It shows `125.000` and gives the plain number as text, `125000`. A dot stands between thousands and a comma starts the decimals, both typed and pasted: `Rp 125.000,00` is 125000. Anything else, such as `125,000` or `125.5`, stays on screen with a message and gives `''`, so the server refuses to save it. Use it for required prices only: an optional one would be saved as empty. Prepare a price of the server with `plainAmount()` (`lib/money.ts`): PostgreSQL sends `"125000.00"`. Old prices with decimals keep them (`125.000,50`) until someone edits them.

### Choices

`<ChoiceGroup label required value onChange options={[['L', t('acct_male')], ...]} error />` shows two or three choices as big radio buttons. Pass `''` when nothing is known: never choose for the user.

### Lines with a price

`LineItems.tsx` has `LineList` (heading and add button), `Line` (name, quantity, price, subtotal) and `PartLines` (the parts of a service or an order). Every line is a small card, so nothing scrolls sideways on a phone. Remove the errors when a line is removed: the server counts the lines (`jasas.0.harga_jasa`). `lineLabels` and `partLabels` give the names for `ErrorSummary`.

### Asking first

```tsx
confirmAction({
    title: fill(t('ui_delete_title'), { name }), // "Hapus Filter Udara?"
    description: t('inv_delete_desc'), // what happens next; it must be true
    confirmLabel: t('ui_delete'),
    run: (finish) => router.delete(url, { onFinish: finish }),
});
```

Works in any handler on a page with the admin layout. The question is busy until `finish` is called, then it closes, or stays open with a message when the server gave no answer.

Ask only before something that is hard to undo. Do not ask before harmless actions, such as confirming a booking: people who see too many questions stop reading them.

### Saves without an answer

`lib/save-guard.ts` watches every save of the admin pages; nothing has to be added per form.

- A dropped connection, a server error, an ended session and the like never close the dialog or clear a form. `Modal` and the question of `confirmAction` say what happened and what to do; a save outside a dialog opens a small dialog with the same message, because a toast would cover buttons and disappear unread. Never write "not saved" when the server may have saved it.
- When the session has ended, the server answers with the login page and Inertia calls that a success. The guard turns it into a failure, so a success message in `onSuccess` is safe.
- When a message or dialog is closed and the change may have been saved, the page data is loaded again.
- After 20 seconds without an answer the message offers "Berhenti menunggu". Nothing is stopped or sent again automatically: a photo may need the time, and the server may still save it.
- A dialog that is not a `Modal` shows the message itself: `const { failure } = useSaveFailure(isOpen)` and `<SaveFailureMessage failure={failure} />`.
- Do not offer a change that logs the user out before the answer: it looks like an ended session, so the message would be wrong. That is why your own password is changed on the security page and not on the users page.
- A redirect to another page is also a success for Inertia. Where that can happen (confirm the password, verify the email address), look at `component` in `onSuccess`.
- Only one save runs at a time; a second one is refused. For a button that saves without a dialog, use `disabled={useIsSaving()}` (`hooks/use-save-guard.ts`), so people see it.
- Use `router` or `useForm` for saves. The guard does not see `fetch` or `useHttp`.
- `onError` is only for refused values: show `ErrorSummary`, or a toast when there is no form.

### Panels

`Panel.tsx` has `<Panel title description aside plain>`, a part of a page with its own heading (`plain` leaves out the box, for a `DataList`), and `<Facts items={[[label, value]]} />` for labels with values. `CopyButton` copies a text and says whether that worked. `<ImageLightbox src name />` (`components/ui`) is a small photo that opens large.

`SystemProblems` on the dashboard tells admins what does not work (Google Drive, backups). Add a check in `app/Support/SystemCheck.php` with the texts `dash_problem_<name>` and `dash_problem_<name>_help`.

### Pictures

Only the dashboard has banners: `banner` of `ListPage` and of the workshop status `Panel`, with the car of the landing page as a picture. They are dark in both modes; the car of the workshop status is grey when closed. No 3D, moving backgrounds or blur in the admin pages, and no decoration in lists and forms. `DayStrip` shows how busy each day of the booking queue is; cancelled bookings do not count.

### Performance mode

`hooks/use-performance.ts` keeps Automatic, Normal or Performance on the device. Automatic follows "reduce motion" and data saver. Choosing another mode loads the page again. The mode puts `lite` on `<html>`, which stops animations, transitions and blur (`app.css`), and makes Framer Motion skip to the end.

- Decoration that must not even be downloaded, such as 3D: leave it out with `useIsLite()`. `Preloader` needs the 3D library too; always load it with `lazy()`.
- See-through parts above scrolling content need a solid background without the blur: `lite:bg-panel`.
- Never put information or a function only in an animation.

### Charts

Bars are plain elements, no chart library: `IncomeBars.tsx` (income page and dashboard) and `dashboard/ServiceProgress.tsx`. The numbers are always written beside them, and stripes tell colours apart. Finished services count only for this month; all of them together would hide the few that are waiting.

### Lists

```tsx
<ListPage
    title={t('inv_title')} // first word black, the rest red
    description={t('...')}
    action={{ label: t('dash_add_part'), icon: Plus, onClick: () => openForm(null) }}
    stats={[[t('dash_total_items'), stats.totalItems]]}
>
    <ListTools search={search} onSearch={setSearch} searchLabel={t('inv_search')} filter={...} sort={...} />
    <DataList ... />
</ListPage>
```

`ListPage` is the frame: heading, main button, summary tiles. `action` can have `href` instead of `onClick`; `tools` holds quiet controls before the main button; a tile can have a note or the full width on phones: `[label, value, { note, wide: true }]`. Put dialogs after it, not inside (`ImageLightbox` brings its own). `ListTools` has the search, filter and sort fields and works with `useListQuery`. A list that is complete on the page, such as the transactions of one month, searches, filters and sorts in the browser with `matchesSearch` (`lib/utils.ts`). Both kinds of search look for every word separately, so "budi avanza" finds Budi's Avanza. For a date range, add `ListQuery::dates` to the filters and `ListQuery::between` to the query, and pass `dates` and `reset` of `useListQuery` to `ListTools`. Without `sort` there is no sort field. With `dates`, phones show only the search and a button that opens the rest.

```tsx
<DataList
    rows={parts.data}
    columns={[{ key: 'name', header: t('inv_name'), sortKey: 'name', isTitle: true, cell: (part) => part.name }]}
    actions={(part) => [{ label: t('ui_edit'), icon: Pencil, primary: true, onSelect: () => edit(part) }]}
    rowName={(part) => part.name}
    sort={{ ...sortConfig, onToggle: toggleSort }}
    empty={t('inv_empty')}
    footer={<PaginationBar paginator={parts} onPageChange={goToPage} />}
/>
```

- The switch looks at the width of the list itself, so the sidebar counts. `tableFrom` is `md` (768px), `lg` (896px, default) or `xl` (1000px, what a 1366px screen has left beside the open sidebar and a scrollbar). A table must fit in that width: measure with long values and a visible scrollbar (test browsers often hide it). If it does not fit, put related values in one column, such as the car above its plate and the work above the mechanic.
- Both views come from the same columns. Cards have no headings to sort by, so `ListTools` must offer every sort of the table.
- Long text wraps, also inside a word when it has no spaces. Set `nowrap: true` on columns with short values (number, price, date, plate, status).
- `stack: true` on a column with long content (a list of cars or parts): in a card it gets the full width.
- Rows that are not in a `DataList` (booking cards, photos) use `<RowActions actions={...} rowName={...} />` for the same buttons and the same "Lainnya". `disabled` greys an action out.
- An action with `href` is a link; add `newTab: true` to open it in a new tab. `invoiceActions(type, data, t)` (`lib/invoice-actions.ts`) gives print, download and share.
- Give an empty value words (`ui_not_filled`), never a guess or a blank.
- `StatusBadge` shows a status in words with a supporting colour. Use `ServiceStatusBadge` for the status of a service.
- Dates: `formatDate(value, language)`; money: `formatRupiah(amount)`.

## Why, and what we do not know

The rules lean on these sources:

- A review of 40 studies on mobile interfaces for older adults, ages 60 and over (JMIR mHealth and uHealth 2023, e43186).
- Frontiers in Psychology 2022, article 931646.
- Interacting with Computers 2007: show errors after the form is filled in, not during.
- Seckler et al., CHI 2014: guidelines for web forms.
- Nielsen Norman Group on middle-aged users.
- WCAG 2.2, for contrast, reflow, focus and target size.

Limits: much of the research is about people over 60, not about people aged 30 to 60, and none of it is about workshop staff in Indonesia. The exact sizes (16px, 48px, 7 seconds) are our own choice, not a result of a study. Watching a few real users add a part and a service would tell more than any of these sources.
