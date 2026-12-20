import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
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
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#1b1b18]/5 px-6 py-4 sm:flex-row dark:border-white/5">
            <p className="text-xs font-bold tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                {t('dash_showing', 'Showing')} {from}–{to} {t('dash_of', 'of')} {total}
            </p>

            {last_page > 1 && (
                <nav className="flex items-center gap-1" aria-label="Pagination">
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={current_page <= 1}
                        onClick={() => onPageChange(current_page - 1)}
                    >
                        <ChevronLeft className="size-4" />
                        {t('dash_prev', 'Previous')}
                    </Button>

                    {pageItems(current_page, last_page).map((page, index) =>
                        page === null ? (
                            <span key={`gap-${index}`} className="px-2 text-sm opacity-40">
                                …
                            </span>
                        ) : (
                            <Button
                                key={page}
                                size="sm"
                                variant={page === current_page ? 'default' : 'ghost'}
                                className={page === current_page ? 'bg-red-600 text-white hover:bg-red-700' : ''}
                                aria-current={page === current_page ? 'page' : undefined}
                                onClick={() => onPageChange(page)}
                            >
                                {page}
                            </Button>
                        ),
                    )}

                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={current_page >= last_page}
                        onClick={() => onPageChange(current_page + 1)}
                    >
                        {t('dash_next', 'Next')}
                        <ChevronRight className="size-4" />
                    </Button>
                </nav>
            )}
        </div>
    );
}
