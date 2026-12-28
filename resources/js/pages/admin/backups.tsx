import { router } from '@inertiajs/react';
import { DatabaseBackup, Download } from 'lucide-react';
import { SystemProblems } from '@/components/admin/SystemProblems';
import type { SystemProblem } from '@/components/admin/SystemProblems';
import { DataList } from '@/components/admin/ui/DataList';
import type { Column } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import { Panel } from '@/components/admin/ui/Panel';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';
import { useIsSaving } from '@/hooks/use-save-guard';
import { fill, formatDate } from '@/lib/utils';

interface Backup {
    /** File name; also the key of the list. */
    id: string;
    date: string;
    size: number;
}

/** "340 KB" or "12,5 MB". */
const formatSize = (bytes: number, language: 'id' | 'en') => {
    const inMegabytes = bytes >= 1024 * 1024;
    const amount = bytes / (inMegabytes ? 1024 * 1024 : 1024);

    return `${new Intl.NumberFormat(language === 'id' ? 'id-ID' : 'en-GB', {
        maximumFractionDigits: inMegabytes ? 1 : 0,
    }).format(Math.max(amount, 1))} ${inMegabytes ? 'MB' : 'KB'}`;
};

export default function BackupsPage({
    dailyAt,
    downloadError,
    problems,
    backups,
}: {
    dailyAt: string;
    downloadError: 'failed' | 'unencrypted' | null;
    /** Both arrive after the page: Google Drive can be slow. */
    problems?: SystemProblem[];
    /** Null when Google Drive does not answer. */
    backups?: { file: string; date: string; size: number }[] | null;
}) {
    const { t, language } = useLanguage();
    const isSaving = useIsSaving();

    const columns: Column<Backup>[] = [
        {
            key: 'date',
            header: t('bak_date'),
            isTitle: true,
            cell: ({ date }) => (
                <span className="font-bold">
                    {formatDate(date, language, true)}
                </span>
            ),
        },
        {
            key: 'size',
            header: t('bak_size'),
            nowrap: true,
            cell: ({ size }) => formatSize(size, language),
        },
    ];

    return (
        <ListPage
            title={t('bak_title')}
            description={t('bak_desc')}
            tools={
                <Button
                    type="button"
                    variant="brand"
                    size="touch"
                    disabled={isSaving}
                    onClick={() =>
                        router.post(
                            '/admin/backups',
                            {},
                            { preserveScroll: true },
                        )
                    }
                >
                    <DatabaseBackup aria-hidden="true" />
                    {t(isSaving ? 'bak_running' : 'bak_now')}
                </Button>
            }
            notice={
                <>
                    {downloadError && (
                        <p
                            role="alert"
                            className="rounded-xl border-2 border-danger p-4 font-semibold"
                        >
                            {t(`bak_download_${downloadError}`)}
                        </p>
                    )}
                    <SystemProblems problems={problems} />
                </>
            }
        >
            {backups ? (
                <DataList
                    rows={backups.map(({ file, ...rest }) => ({
                        id: file,
                        ...rest,
                    }))}
                    columns={columns}
                    tableFrom="md"
                    rowName={({ date }) => formatDate(date, language, true)}
                    actions={({ id }) => [
                        {
                            label: t('bak_download'),
                            icon: Download,
                            href: `/admin/backups/${id}`,
                            newTab: true,
                            primary: true,
                        },
                    ]}
                    empty={t('bak_empty')}
                />
            ) : (
                <p
                    role="status"
                    className="rounded-3xl border border-line bg-panel p-6"
                >
                    {t(backups === null ? 'bak_no_list' : 'bak_loading')}
                </p>
            )}

            <Panel title={t('bak_about')}>
                <ul className="list-disc space-y-2 pl-5">
                    <li>{fill(t('bak_about_daily'), { time: dailyAt })}</li>
                    <li>{t('bak_about_content')}</li>
                    <li>{t('bak_about_password')}</li>
                    <li>{t('bak_about_restore')}</li>
                </ul>
            </Panel>
        </ListPage>
    );
}

BackupsPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Backups', href: '/admin/backups' },
    ],
};
