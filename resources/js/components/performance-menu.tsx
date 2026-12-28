import { Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/hooks/use-language';
import { PERFORMANCE_CHOICES, usePerformance } from '@/hooks/use-performance';
import type { PerformanceChoice } from '@/hooks/use-performance';

/** The performance mode of this device; the button shows the choice. */
export function PerformanceMenu({ className }: { className?: string }) {
    const { t } = useLanguage();
    const { choice, setChoice } = usePerformance();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="quiet"
                    size="touch"
                    className={className}
                    aria-label={`${t('perf_mode')}: ${t(`perf_${choice}`)}`}
                >
                    <Zap aria-hidden="true" />
                    {t(`perf_${choice}`)}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="w-72 rounded-xl border-control bg-panel text-ink"
            >
                <p className="px-3 py-2 text-base text-ink-soft">
                    {t('perf_hint')}
                </p>
                <DropdownMenuRadioGroup
                    aria-label={t('perf_mode')}
                    value={choice}
                    onValueChange={(value) =>
                        setChoice(value as PerformanceChoice)
                    }
                >
                    {PERFORMANCE_CHOICES.map((option) => (
                        <DropdownMenuRadioItem
                            key={option}
                            value={option}
                            className="min-h-12 cursor-pointer rounded-lg text-base text-ink focus:bg-soft focus:text-ink data-[state=checked]:font-semibold"
                        >
                            {t(`perf_${option}`)}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
