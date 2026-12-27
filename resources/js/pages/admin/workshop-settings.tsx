import { useForm } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Field } from '@/components/admin/ui/Field';
import { ListPage } from '@/components/admin/ui/ListPage';
import { PageForm } from '@/components/admin/ui/PageForm';
import { Panel } from '@/components/admin/ui/Panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';
import { cn } from '@/lib/utils';

interface DayHours {
    open: string;
    close: string;
    is_closed: boolean;
}

interface StoreSettings {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    whatsapp: string | null;
    address: string | null;
    maps_link: string | null;
    instagram_link: string | null;
    facebook_link: string | null;
    tiktok_link: string | null;
    /** The day in English => its hours. */
    opening_hours: Record<string, DayHours>;
    logo_path: string | null;
}

const DAY_ENDS = ['open', 'close'] as const;

export default function WorkshopSettings({
    settings,
}: {
    settings: StoreSettings;
}) {
    const { t } = useLanguage();
    const {
        data,
        setData,
        patch,
        processing,
        errors,
        setError,
        clearErrors,
        isDirty,
    } = useForm({
        ...settings,
        logo: null as File | null,
    });
    const days = Object.entries(data.opening_hours);

    const labels = {
        name: t('dash_workshop_name'),
        email: t('shop_email'),
        address: t('shop_address'),
        maps_link: t('shop_maps'),
        whatsapp: t('dash_whatsapp'),
        phone: t('dash_whatsapp'),
        instagram_link: 'Instagram',
        facebook_link: 'Facebook',
        tiktok_link: 'TikTok',
        opening_hours: t('shop_hours'),
        ...Object.fromEntries(
            days.flatMap(([day]) =>
                DAY_ENDS.map((end) => [
                    `opening_hours.${day}.${end}`,
                    `${t(`day_${day.toLowerCase()}`)}, ${t(`shop_time_${end}`)}`,
                ]),
            ),
        ),
    };

    const changeDay = (day: string, values: Partial<DayHours>) =>
        setData('opening_hours', {
            ...data.opening_hours,
            [day]: { ...data.opening_hours[day], ...values },
        });

    const save = () => {
        // The server accepts an open day without a time, and the home page would show "null".
        const missing = days.flatMap(([day, hours]) =>
            DAY_ENDS.filter((end) => !hours.is_closed && !hours[end]).map(
                (end) => [
                    `opening_hours.${day}.${end}`,
                    'The time field is required.', // translated like Laravel's own
                ],
            ),
        );

        if (missing.length > 0) {
            clearErrors();
            setError(Object.fromEntries(missing));

            return;
        }

        patch('/admin/workshop-settings', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(t('dash_saved'));
            },
        });
    };

    return (
        <ListPage
            title={t('dash_workshop_identity')}
            description={t('shop_desc')}
        >
            <PageForm
                onSubmit={save}
                isDirty={isDirty}
                processing={processing}
                errors={errors}
                labels={labels}
            >
                <div className="grid gap-4 sm:gap-6 @4xl:grid-cols-2 @4xl:items-start">
                    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
                        <Panel title={t('dash_general_info')}>
                            <Field
                                label={labels.name}
                                hint={t('shop_name_fixed')}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        readOnly
                                        value={data.name}
                                        className={cn(
                                            control.className,
                                            'bg-soft',
                                        )}
                                    />
                                )}
                            </Field>
                            <Field
                                label={labels.email}
                                required={false}
                                error={errors.email}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        type="email"
                                        value={data.email ?? ''}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                    />
                                )}
                            </Field>
                            <Field
                                label={labels.address}
                                required={false}
                                error={errors.address}
                            >
                                {(control) => (
                                    <textarea
                                        {...control}
                                        rows={3}
                                        value={data.address ?? ''}
                                        onChange={(e) =>
                                            setData('address', e.target.value)
                                        }
                                    />
                                )}
                            </Field>
                            <Field
                                label={labels.maps_link}
                                required={false}
                                hint={t('shop_maps_hint')}
                                error={errors.maps_link}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        type="url"
                                        value={data.maps_link ?? ''}
                                        onChange={(e) =>
                                            setData('maps_link', e.target.value)
                                        }
                                    />
                                )}
                            </Field>
                            {data.maps_link?.startsWith('https://') && (
                                <Button
                                    variant="quiet"
                                    size="touch"
                                    className="self-start"
                                    asChild
                                >
                                    <a
                                        href={data.maps_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <ExternalLink aria-hidden="true" />
                                        {t('shop_maps_open')}
                                    </a>
                                </Button>
                            )}
                        </Panel>

                        <Panel title={t('shop_contact')}>
                            <Field
                                label={labels.whatsapp}
                                required={false}
                                hint={t('shop_whatsapp_hint')}
                                error={errors.whatsapp ?? errors.phone}
                            >
                                {(control) => (
                                    <Input
                                        {...control}
                                        type="tel"
                                        value={data.whatsapp ?? ''}
                                        onChange={(e) =>
                                            // One number for both.
                                            setData((previous) => ({
                                                ...previous,
                                                whatsapp: e.target.value,
                                                phone: e.target.value,
                                            }))
                                        }
                                    />
                                )}
                            </Field>
                            {(
                                [
                                    'instagram_link',
                                    'facebook_link',
                                    'tiktok_link',
                                ] as const
                            ).map((name) => (
                                <Field
                                    key={name}
                                    label={labels[name]}
                                    required={false}
                                    hint={t('shop_link_hint')}
                                    error={errors[name]}
                                >
                                    {(control) => (
                                        <Input
                                            {...control}
                                            type="url"
                                            value={data[name] ?? ''}
                                            onChange={(e) =>
                                                setData(name, e.target.value)
                                            }
                                        />
                                    )}
                                </Field>
                            ))}
                        </Panel>
                    </div>

                    <Panel
                        title={labels.opening_hours}
                        description={t('shop_hours_hint')}
                    >
                        <ul className="divide-y divide-line">
                            {days.map(([day, hours]) => (
                                <Day
                                    key={day}
                                    name={t(`day_${day.toLowerCase()}`)}
                                    hours={hours}
                                    errors={{
                                        open: errors[
                                            `opening_hours.${day}.open`
                                        ],
                                        close: errors[
                                            `opening_hours.${day}.close`
                                        ],
                                    }}
                                    onChange={(values) =>
                                        changeDay(day, values)
                                    }
                                />
                            ))}
                        </ul>
                    </Panel>
                </div>
            </PageForm>
        </ListPage>
    );
}

function Day({
    name,
    hours,
    errors,
    onChange,
}: {
    name: string;
    hours: DayHours;
    errors: { open?: string; close?: string };
    onChange: (values: Partial<DayHours>) => void;
}) {
    const { t } = useLanguage();

    return (
        <li role="group" aria-label={name} className="flex flex-col gap-2 py-3">
            <div className="flex items-center justify-between gap-4">
                <span className="text-lg font-bold">{name}</span>
                <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-control px-4 font-semibold hover:bg-soft has-focus-visible:ring-2 has-focus-visible:ring-ink has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-panel">
                    <input
                        type="checkbox"
                        checked={!hours.is_closed}
                        onChange={(e) =>
                            onChange({ is_closed: !e.target.checked })
                        }
                        className="size-5 accent-red-600 outline-none"
                    />
                    {t('shop_open')}
                </label>
            </div>
            {hours.is_closed ? (
                <p>{t('day_closed')}</p>
            ) : (
                <div className="grid grid-cols-2 gap-3">
                    {DAY_ENDS.map((end) => (
                        <Field
                            key={end}
                            label={t(`shop_time_${end}`)}
                            required
                            error={errors[end]}
                        >
                            {(control) => (
                                <Input
                                    {...control}
                                    type="time"
                                    value={hours[end] ?? ''}
                                    onChange={(e) =>
                                        onChange({ [end]: e.target.value })
                                    }
                                />
                            )}
                        </Field>
                    ))}
                </div>
            )}
        </li>
    );
}

WorkshopSettings.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Workshop Identity', href: '/admin/workshop-settings' },
    ],
};
