import { Head } from '@inertiajs/react';
import { ChoiceGroup } from '@/components/admin/ui/ChoiceGroup';
import { Panel } from '@/components/admin/ui/Panel';
import { useAppearance } from '@/hooks/use-appearance';
import { useLanguage } from '@/hooks/use-language';
import { PERFORMANCE_CHOICES, usePerformance } from '@/hooks/use-performance';
import { fill } from '@/lib/utils';
import { edit } from '@/routes/appearance';
import { edit as editProfile } from '@/routes/profile';

export default function Appearance() {
    const { t } = useLanguage();
    const { appearance, updateAppearance } = useAppearance();
    const { choice, setChoice, isLite } = usePerformance();

    return (
        <>
            <Head title={t('set_look')} />

            <Panel title={t('set_look')} description={t('set_look_desc')}>
                <ChoiceGroup
                    label={t('set_look_label')}
                    value={appearance}
                    onChange={updateAppearance}
                    options={[
                        ['light', t('theme_light')],
                        ['dark', t('theme_dark')],
                        ['system', t('set_look_system')],
                    ]}
                />
                <ChoiceGroup
                    label={t('perf_mode')}
                    hint={
                        <>
                            {t('perf_hint')}
                            {choice === 'auto' &&
                                ` ${fill(t('perf_auto_now'), {
                                    mode: t(
                                        isLite
                                            ? 'perf_performance'
                                            : 'perf_normal',
                                    ),
                                })}`}
                        </>
                    }
                    value={choice}
                    onChange={setChoice}
                    options={PERFORMANCE_CHOICES.map((option) => [
                        option,
                        t(`perf_${option}`),
                    ])}
                />
            </Panel>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        { title: 'nav_account_settings', href: editProfile() },
        { title: 'set_look', href: edit() },
    ],
};
