import { Panel } from '@/components/admin/ui/Panel';
import { useLanguage } from '@/hooks/use-language';

/** `selesai` counts this month only; the others count every open service. */
export type ServiceCounts = Record<'antri' | 'proses' | 'selesai', number>;

/** Running work has stripes too, so that the bar can be read without its colours. */
const PARTS = [
    ['antri', 'svc_status_antri', 'bg-amber-600 dark:bg-amber-500'],
    [
        'proses',
        'svc_status_proses',
        'bg-blue-600 bg-[repeating-linear-gradient(135deg,transparent_0_4px,rgb(255_255_255/0.45)_4px_6px)] dark:bg-blue-500',
    ],
    ['selesai', 'dash_work_done', 'bg-green-700 dark:bg-green-600'],
] as const;

/** How much work waits, runs and is done: one bar, with the numbers below. */
export function ServiceProgress({
    counts,
    className,
}: {
    counts: ServiceCounts;
    className?: string;
}) {
    const { t } = useLanguage();
    const isEmpty = PARTS.every(([status]) => counts[status] === 0);

    return (
        <Panel title={t('dash_work')} className={className}>
            {isEmpty ? (
                <p>{t('dash_work_empty')}</p>
            ) : (
                <div
                    aria-hidden="true"
                    className="flex h-5 gap-0.5 overflow-hidden rounded-lg"
                >
                    {PARTS.map(
                        ([status, , fill]) =>
                            counts[status] > 0 && (
                                <span
                                    key={status}
                                    className={`min-w-3 ${fill}`}
                                    style={{ flex: counts[status] }}
                                />
                            ),
                    )}
                </div>
            )}
            <dl className="divide-y divide-line">
                {PARTS.map(([status, label, fill]) => (
                    <div
                        key={status}
                        className="flex items-center justify-between gap-4 py-2"
                    >
                        <dt className="flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className={`size-4 shrink-0 rounded-sm ${fill}`}
                            />
                            {t(label)}
                        </dt>
                        <dd className="text-xl font-bold">{counts[status]}</dd>
                    </div>
                ))}
            </dl>
        </Panel>
    );
}
