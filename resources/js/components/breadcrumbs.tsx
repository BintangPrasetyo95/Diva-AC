import { Link } from '@inertiajs/react';
import * as React from 'react';

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useLanguage } from '@/hooks/use-language';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types/navigation';

type Props = {
    /** Titles are translation keys. */
    breadcrumbs?: BreadcrumbItemType[];
};

/** The way back to the pages above this one. A page without any has no breadcrumbs. */
export function Breadcrumbs({ breadcrumbs = [] }: Props) {
    const { t } = useLanguage();

    if (breadcrumbs.length < 2) {
        return null;
    }

    return (
        <Breadcrumb className="min-w-0" aria-label={t('nav_breadcrumbs')}>
            <BreadcrumbList className="gap-x-2 gap-y-0 text-base text-ink-soft sm:gap-2">
                {breadcrumbs.map((item, index) => {
                    const isLast = index === breadcrumbs.length - 1;

                    return (
                        <React.Fragment key={`${item.title}-${index}`}>
                            <BreadcrumbItem>
                                {isLast ? (
                                    <BreadcrumbPage className="text-ink">
                                        {t(item.title)}
                                    </BreadcrumbPage>
                                ) : (
                                    <BreadcrumbLink
                                        asChild
                                        className="inline-flex min-h-12 min-w-12 items-center rounded-lg underline underline-offset-4 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ink"
                                    >
                                        <Link href={item.href}>
                                            {t(item.title)}
                                        </Link>
                                    </BreadcrumbLink>
                                )}
                            </BreadcrumbItem>
                            {!isLast && <BreadcrumbSeparator />}
                        </React.Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}
