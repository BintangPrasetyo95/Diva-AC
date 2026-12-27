import { Head } from '@inertiajs/react';
import { ChoiceGroup } from '@/components/admin/ui/ChoiceGroup';
import { Panel } from '@/components/admin/ui/Panel';
import { useAppearance } from '@/hooks/use-appearance';
import { useLanguage } from '@/hooks/use-language';
import { edit } from '@/routes/appearance';
import { edit as editProfile } from '@/routes/profile';

export default function Appearance() {
    const { t } = useLanguage();
    const { appearance, updateAppearance } = useAppearance();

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
