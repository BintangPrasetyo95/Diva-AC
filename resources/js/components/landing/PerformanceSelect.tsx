import { Zap } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { PERFORMANCE_CHOICES, usePerformance } from '@/hooks/use-performance';
import type { PerformanceChoice } from '@/hooks/use-performance';

/** The performance mode of this device, in the look of the public menu. */
export default function PerformanceSelect() {
    const { t } = useLanguage();
    const { choice, setChoice } = usePerformance();

    return (
        <label
            title={t('perf_hint')}
            className="flex items-center gap-2 rounded-full border border-[#1b1b18]/10 bg-[#1b1b18]/5 px-3 text-[#1b1b18] focus-within:ring-2 focus-within:ring-red-600 dark:border-white/20 dark:bg-white/10 dark:text-white"
        >
            <Zap aria-hidden="true" className="size-4 shrink-0" />
            <select
                aria-label={t('perf_mode')}
                value={choice}
                onChange={(event) =>
                    setChoice(event.target.value as PerformanceChoice)
                }
                className="h-10 min-w-0 flex-1 cursor-pointer bg-transparent text-xs font-bold outline-none"
            >
                {PERFORMANCE_CHOICES.map((option) => (
                    <option
                        key={option}
                        value={option}
                        className="bg-white text-[#1b1b18] dark:bg-[#121212] dark:text-white"
                    >
                        {t(`perf_${option}`)}
                    </option>
                ))}
            </select>
        </label>
    );
}
