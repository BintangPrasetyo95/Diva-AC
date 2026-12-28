import { TriangleAlert } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { fill, formatDate } from '@/lib/utils';

/** From SystemCheck.php. */
export interface SystemProblem {
    problem: 'drive' | 'no_backup' | 'old_backup' | 'backup_password';
    date?: string;
}

/** What does not work and what to do about it. Shows nothing when all is well. */
export function SystemProblems({ problems }: { problems?: SystemProblem[] }) {
    const { t, language } = useLanguage();

    // Always there, so that screen readers announce what appears in it later.
    return (
        <div role="status" className="empty:hidden">
            {problems && problems.length > 0 && (
                <div className="rounded-xl border-2 border-danger p-4">
                    <h2 className="flex items-center gap-2 text-lg font-bold">
                        <TriangleAlert
                            aria-hidden="true"
                            className="size-6 shrink-0 text-danger"
                        />
                        {t('dash_problems')}
                    </h2>
                    <ul className="mt-3 space-y-3">
                        {problems.map(({ problem, date }) => (
                            <li key={problem}>
                                <p className="font-semibold">
                                    {fill(t(`dash_problem_${problem}`), {
                                        date: date
                                            ? formatDate(date, language)
                                            : '',
                                    })}
                                </p>
                                <p className="text-ink-soft">
                                    {t(`dash_problem_${problem}_help`)}
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
