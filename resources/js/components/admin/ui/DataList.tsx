import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown } from 'lucide-react';
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/hooks/use-language';
import { LIST_ID } from '@/hooks/use-list-query';

export interface Column<T> {
    key: string;
    header: string;
    cell: (row: T) => React.ReactNode;
    /** The server's sort key; makes the table heading a button. */
    sortKey?: string;
    /** Short values that must stay on one line: number, price, date, plate, status. */
    nowrap?: boolean;
    /** The heading of the card. Use it for one column. */
    isTitle?: boolean;
    /** Long content: in a card it goes below its heading, over the full width. */
    stack?: boolean;
}

export interface RowAction {
    label: string;
    icon: LucideIcon;
    onSelect?: () => void;
    /** Makes it a link instead of a button. */
    href?: string;
    /** Opens `href` in a new tab. */
    newTab?: boolean;
    /** Always visible. Everything else goes under "Lainnya". */
    primary?: boolean;
    destructive?: boolean;
    disabled?: boolean;
}

/** Room the table needs; below it the list shows cards. Written out for Tailwind. */
const LAYOUTS = {
    md: { table: 'hidden @3xl:block', cards: '@3xl:hidden' }, // 768px
    lg: { table: 'hidden @4xl:block', cards: '@4xl:hidden' }, // 896px
    // Below 1021px, what is left on a 1366px screen beside the sidebar and a scrollbar.
    xl: {
        table: 'hidden @min-[1000px]:block',
        cards: '@min-[1000px]:hidden',
    },
};

/** Space around a cell: tighter where the width is scarce. */
const CELL = 'px-2 py-3 first:pl-3 last:pr-3 @min-[1200px]:px-3';

interface DataListProps<T> {
    rows: T[];
    columns: Column<T>[];
    actions?: (row: T) => RowAction[];
    /** Name of the row, read out with its buttons: "Ubah Filter Udara". */
    rowName: (row: T) => string;
    /** Width of the list (not of the screen) from which the table is shown. */
    tableFrom?: keyof typeof LAYOUTS;
    sort?: {
        key: string;
        direction: 'asc' | 'desc';
        onToggle: (key: string) => void;
    };
    empty: React.ReactNode;
    /** Below the rows, usually the PaginationBar. */
    footer?: React.ReactNode;
}

/** A list as a table where it fits and as cards where it does not. See docs/admin-ux.md. */
export function DataList<T extends { id: number | string }>({
    rows,
    columns,
    actions,
    rowName,
    tableFrom = 'lg',
    sort,
    empty,
    footer,
}: DataListProps<T>) {
    const { t } = useLanguage();
    const layout = LAYOUTS[tableFrom];
    const title = columns.find((column) => column.isTitle);

    return (
        <div
            id={LIST_ID}
            tabIndex={-1}
            // On phones the cards have the full width, without a box around them.
            className={`@container scroll-mt-4 overflow-hidden rounded-3xl border border-line bg-panel text-base text-ink outline-none ${rows.length > 0 ? 'max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent' : ''}`}
        >
            {rows.length === 0 && (
                <div className="px-6 py-16 text-center text-ink-soft">
                    {empty}
                </div>
            )}

            {rows.length > 0 && (
                // Scrolls only when a value is longer than expected: nothing may be cut off.
                <div className={`overflow-x-auto ${layout.table}`}>
                    <table className="w-full text-left">
                        <thead className="border-b border-line bg-soft">
                            <tr>
                                {columns.map((column) => (
                                    <HeaderCell
                                        key={column.key}
                                        column={column}
                                        sort={sort}
                                    />
                                ))}
                                {actions && (
                                    <th className={`${CELL} font-semibold`}>
                                        {t('dash_col_actions')}
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {rows.map((row) => (
                                <tr key={row.id}>
                                    {columns.map((column) => (
                                        <td
                                            key={column.key}
                                            className={`${CELL} ${column.nowrap ? 'whitespace-nowrap' : column.isTitle ? 'min-w-44 wrap-anywhere' : 'min-w-28 wrap-anywhere'}`}
                                        >
                                            {column.cell(row)}
                                        </td>
                                    ))}
                                    {actions && (
                                        <td
                                            className={`w-px *:*:px-3 @min-[1200px]:*:*:px-4 ${CELL}`}
                                        >
                                            <RowActions
                                                actions={actions(row)}
                                                rowName={rowName(row)}
                                            />
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {rows.length > 0 && (
                <ul
                    className={`grid gap-4 p-3 max-sm:px-0 max-sm:pt-0 @2xl:grid-cols-2 @2xl:p-4 ${layout.cards}`}
                >
                    {rows.map((row) => (
                        <li
                            key={row.id}
                            className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-panel p-4"
                        >
                            {title && (
                                <div className="text-lg font-bold wrap-anywhere">
                                    {title.cell(row)}
                                </div>
                            )}
                            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
                                {columns
                                    .filter((column) => column !== title)
                                    .map((column) => (
                                        <React.Fragment key={column.key}>
                                            <dt
                                                className={`text-ink-soft ${column.stack ? 'col-span-2' : 'max-w-32'}`}
                                            >
                                                {column.header}
                                            </dt>
                                            <dd
                                                className={`wrap-anywhere ${column.stack ? 'col-span-2' : ''}`}
                                            >
                                                {column.cell(row)}
                                            </dd>
                                        </React.Fragment>
                                    ))}
                            </dl>
                            {actions && (
                                <div className="mt-auto pt-1 *:*:flex-auto *:flex-wrap">
                                    <RowActions
                                        actions={actions(row)}
                                        rowName={rowName(row)}
                                    />
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {footer}
        </div>
    );
}

function HeaderCell<T>({
    column,
    sort,
}: {
    column: Column<T>;
    sort: DataListProps<T>['sort'];
}) {
    const { sortKey, header } = column;

    if (!sort || !sortKey) {
        return <th className={`${CELL} font-semibold`}>{header}</th>;
    }

    const isActive = sort.key === sortKey;
    const isAscending = sort.direction === 'asc';
    const Icon = !isActive ? ArrowUpDown : isAscending ? ArrowUp : ArrowDown;

    return (
        <th
            className="group/head p-0 font-semibold"
            aria-sort={
                isActive ? (isAscending ? 'ascending' : 'descending') : 'none'
            }
        >
            <button
                type="button"
                onClick={() => sort.onToggle(sortKey)}
                className="flex min-h-12 w-full cursor-pointer items-center gap-2 px-2 py-2 text-left outline-none group-first/head:pl-3 hover:underline focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-inset @min-[1200px]:px-3"
            >
                {header}
                <Icon
                    aria-hidden="true"
                    className={`size-4 shrink-0 ${isActive ? 'text-danger' : 'text-ink-soft'}`}
                />
            </button>
        </th>
    );
}

/** The main actions as buttons, the rest under "Lainnya". */
export function RowActions({
    actions,
    rowName,
}: {
    actions: RowAction[];
    rowName: string;
}) {
    const { t } = useLanguage();
    const triggerRef = useRef<HTMLButtonElement>(null);
    const chosen = useRef<(() => void) | null>(null);
    const more = actions.filter((action) => !action.primary);

    return (
        <div className="flex gap-2">
            {actions
                .filter((action) => action.primary)
                .map((action) => (
                    <Button
                        key={action.label}
                        type={action.href ? undefined : 'button'}
                        variant="quiet"
                        size="touch"
                        className="px-4"
                        aria-label={`${action.label} ${rowName}`}
                        disabled={action.disabled}
                        onClick={action.onSelect}
                        asChild={Boolean(action.href)}
                    >
                        <ActionContent action={action} />
                    </Button>
                ))}

            {more.length > 0 && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            ref={triggerRef}
                            type="button"
                            variant="quiet"
                            size="touch"
                            className="px-4"
                            aria-label={`${t('ui_more')} ${rowName}`}
                        >
                            {t('ui_more')}
                            <ChevronDown aria-hidden="true" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="min-w-56 rounded-xl border-control bg-panel text-ink"
                        onCloseAutoFocus={(event) => {
                            // Run the action only now: a dialog opened earlier would
                            // return the focus to the menu item, which is gone.
                            event.preventDefault();
                            triggerRef.current?.focus();
                            chosen.current?.();
                            chosen.current = null;
                        }}
                    >
                        {more.map((action) => (
                            <DropdownMenuItem
                                key={action.label}
                                asChild={Boolean(action.href)}
                                disabled={action.disabled}
                                onSelect={() => {
                                    chosen.current = action.onSelect ?? null;
                                }}
                                className={`min-h-12 cursor-pointer gap-3 rounded-lg px-4 text-base focus:bg-soft [&_svg]:size-5 [&_svg]:text-current ${action.destructive ? 'text-danger focus:text-danger' : 'focus:text-ink'}`}
                            >
                                <ActionContent action={action} />
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </div>
    );
}

/** Icon and word, inside a link when the action goes to another page. */
function ActionContent({
    action: { label, icon: Icon, href, newTab },
    ...props
}: {
    action: RowAction;
}) {
    const content = (
        <>
            <Icon aria-hidden="true" />
            {label}
        </>
    );

    if (!href) {
        return content;
    }

    return newTab ? (
        <a {...props} href={href} target="_blank" rel="noopener">
            {content}
        </a>
    ) : (
        <Link {...props} href={href}>
            {content}
        </Link>
    );
}
