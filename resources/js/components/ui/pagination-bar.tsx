import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';
import type { Paginated } from '@/types/pagination';

interface PaginationBarProps {
    paginator: Pick<Paginated<unknown>, 'current_page' | 'last_page' | 'from' | 'to' | 'total'>;
    onPageChange: (page: number) => void;
}

/** Page numbers to show: first, last and the current page +/- 1, with null for gaps. */
function pageItems(current: number, last: number): (number | null)[] {
    const pages = new Set([1, last, current - 1, current, current + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b);
    const items: (number | null)[] = [];

    sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) {
            items.push(null);
        }

        items.push(page);
    });

    return items;
}

export function PaginationBar({ paginator, onPageChange }: PaginationBarProps) {
    const { t } = useLanguage();
    const { current_page, last_page, from, to, total } = paginator;

    if (total === 0) {
        return null;
    }

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-4 text-base text-ink sm:flex-row sm:flex-wrap">
            <p>
                {t('dash_showing')} {from}–{to} {t('dash_of')} {total}
            </p>

            {last_page > 1 && (
                <nav className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto" aria-label={t('ui_pages')}>
                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        className="px-3"
                        disabled={current_page <= 1}
                        onClick={() => onPageChange(current_page - 1)}
                    >
                        <ChevronLeft aria-hidden="true" />
                        {t('dash_prev')}
                    </Button>

                    {/* Phones have no room for the page numbers. */}
                    <div className="hidden items-center gap-2 sm:flex">
                        {pageItems(current_page, last_page).map((page, index) =>
                            page === null ? (
                                <span key={`gap-${index}`} className="text-ink-soft">
                                    …
                                </span>
                            ) : (
                                <Button
                                    key={page}
                                    type="button"
                                    size="touch-icon"
                                    variant={page === current_page ? 'brand' : 'quiet'}
                                    className="text-base"
                                    aria-label={fill(t('ui_page_of'), { page, last: last_page })}
                                    aria-current={page === current_page ? 'page' : undefined}
                                    onClick={() => onPageChange(page)}
                                >
                                    {page}
                                </Button>
                            ),
                        )}
                    </div>

                    <Button
                        type="button"
                        variant="quiet"
                        size="touch"
                        className="px-3"
                        disabled={current_page >= last_page}
                        onClick={() => onPageChange(current_page + 1)}
                    >
                        {t('dash_next')}
                        <ChevronRight aria-hidden="true" />
                    </Button>
                    <p className="w-full text-center sm:hidden">
                        {fill(t('ui_page_of'), { page: current_page, last: last_page })}
                    </p>
                </nav>
            )}
        </div>
    );
}
