import { useLanguage } from '@/hooks/use-language';
import { formatRupiah } from '@/lib/utils';

export interface IncomeMonth {
    year: number;
    month: number;
    service: number;
    sparepart: number;
    total: number;
}

/** Parts have stripes too, so that the bar can be read without its colours. */
const FILLS = {
    service: 'bg-red-600',
    sparepart:
        'bg-blue-600 bg-[repeating-linear-gradient(135deg,transparent_0_4px,rgb(255_255_255/0.45)_4px_6px)] dark:bg-blue-500',
};

/** The button or link around an IncomeRow. */
export const INCOME_ROW =
    'flex min-h-12 w-full flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-line px-3 py-2 text-left outline-none hover:bg-soft focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-panel';

/** The length of the longest bar; never 0. */
export const highestTotal = (months: IncomeMonth[]) =>
    Math.max(...months.map(({ total }) => total), 1);

/** "Maret: Rp 100. Servis Rp 60, Suku Cadang Rp 40" */
export const describeIncome = (
    { service, sparepart, total }: IncomeMonth,
    name: string,
    t: (key: string) => string,
) =>
    `${name}: ${formatRupiah(total)}. ${t('category_service')} ${formatRupiah(service)}, ${t('category_sparepart')} ${formatRupiah(sparepart)}`;

export function IncomeLegend() {
    const { t } = useLanguage();

    return (
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {(['service', 'sparepart'] as const).map((type) => (
                <li key={type} className="flex items-center gap-2">
                    <span
                        aria-hidden="true"
                        className={`size-4 rounded-sm ${FILLS[type]}`}
                    />
                    {t(`category_${type}`)}
                </li>
            ))}
        </ul>
    );
}

/** Name, bar and amount of one month, inside an INCOME_ROW. */
export function IncomeRow({
    name,
    data: { service, sparepart, total },
    max,
}: {
    name: string;
    data: IncomeMonth;
    max: number;
}) {
    return (
        <>
            <span className="w-24">{name}</span>
            <span className="ml-auto text-right whitespace-nowrap sm:order-last sm:w-36">
                {formatRupiah(total)}
            </span>
            <span className="h-3 basis-full sm:flex-1 sm:basis-0">
                {total > 0 && (
                    <span
                        className="flex h-full min-w-1 gap-0.5 overflow-hidden rounded-r"
                        style={{ width: `${(total / max) * 100}%` }}
                    >
                        {service > 0 && (
                            <span
                                className={FILLS.service}
                                style={{ flex: service / total }}
                            />
                        )}
                        {sparepart > 0 && (
                            <span
                                className={FILLS.sparepart}
                                style={{ flex: sparepart / total }}
                            />
                        )}
                    </span>
                )}
            </span>
        </>
    );
}
