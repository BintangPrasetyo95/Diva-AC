import { useForm } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    ArrowDown,
    ArrowUp,
    ChevronUp,
    Gauge,
    History,
    Pencil,
    PenTool,
    Plus,
    ShieldCheck,
    ShoppingCart,
    Trash2,
    Wind,
    Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ChoiceGroup } from '@/components/admin/ui/ChoiceGroup';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { RowActions } from '@/components/admin/ui/DataList';
import { Field } from '@/components/admin/ui/Field';
import { FileInput } from '@/components/admin/ui/FileInput';
import { ListPage } from '@/components/admin/ui/ListPage';
import { PageForm } from '@/components/admin/ui/PageForm';
import { StatusBadge } from '@/components/admin/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';

/** The website shows the services in the order of the list. */
interface ServiceItem {
    /** "new-..." until it is saved. */
    id: number | string;
    slug: string;
    title_id: string;
    title_en: string;
    description_id: string;
    description_en: string;
    detailed_description_id: string | null;
    detailed_description_en: string | null;
    features_id: string[] | null;
    features_en: string[] | null;
    benefits_id: string[] | null;
    benefits_en: string[] | null;
    icon: string;
    image: string | null;
    image_url: string | null;
    image_file?: File | null;
    order: number;
    is_active: boolean;
}

/** Name in the database => icon and label. */
const ICONS: Record<string, [icon: LucideIcon, label: string]> = {
    Wind: [Wind, 'lsv_icon_wind'],
    ShoppingCart: [ShoppingCart, 'lsv_icon_cart'],
    PenTool: [PenTool, 'lsv_icon_pen'],
    Gauge: [Gauge, 'lsv_icon_gauge'],
    ShieldCheck: [ShieldCheck, 'lsv_icon_shield'],
    History: [History, 'lsv_icon_history'],
    Wrench: [Wrench, 'lsv_icon_wrench'],
};

const TEXT_FIELDS = [
    ['title_id', 'lsv_field_title_id'],
    ['title_en', 'lsv_field_title_en'],
    ['description_id', 'lsv_field_text_id'],
    ['description_en', 'lsv_field_text_en'],
] as const;

export default function LandingServices({
    services: initialServices,
}: {
    services: ServiceItem[];
}) {
    const { t, language } = useLanguage();
    const [openId, setOpenId] = useState<number | string | null>(null);
    const {
        data,
        setData,
        setDefaults,
        patch,
        processing,
        errors,
        clearErrors,
        isDirty,
    } = useForm({ services: initialServices });
    const { services } = data;

    const titleOf = (service: ServiceItem) =>
        (language === 'id' ? service.title_id : service.title_en) ||
        t(typeof service.id === 'string' ? 'lsv_new' : 'ui_not_filled');

    const errorOf = (index: number, field: string) =>
        (errors as Partial<Record<string, string>>)[
            `services.${index}.${field}`
        ];

    const labels: Record<string, string> = {
        services: t('lsv_title'), // the server wants at least one
        image: t('gal_photo'), // could not be stored; the server does not say which one
        ...Object.fromEntries(
            services.flatMap((service, index) =>
                [
                    ...TEXT_FIELDS,
                    ['image_file', 'gal_photo'],
                    ['icon', 'lsv_icon'],
                    ['is_active', 'lsv_visible'],
                ].map(([field, label]) => [
                    `services.${index}.${field}`,
                    `${titleOf(service)}, ${t(label)}`,
                ]),
            ),
        ),
    };

    const change = (index: number, values: Partial<ServiceItem>) =>
        setData(
            'services',
            services.map((service, position) =>
                position === index ? { ...service, ...values } : service,
            ),
        );

    /** The errors of the last save name a position in the list, which changes here. */
    const setList = (list: ServiceItem[]) => {
        clearErrors();
        setData('services', list);
    };

    const addService = () => {
        const id = `new-${Date.now()}`;

        setData('services', [
            ...services,
            {
                id,
                slug: '',
                title_id: '',
                title_en: '',
                description_id: '',
                description_en: '',
                detailed_description_id: '',
                detailed_description_en: '',
                features_id: [],
                features_en: [],
                benefits_id: [],
                benefits_en: [],
                icon: 'Wind',
                image: null,
                image_url: null,
                order: services.length,
                is_active: true,
            },
        ]);
        setOpenId(id);
        requestAnimationFrame(() =>
            document
                .querySelector<HTMLElement>('main li:last-child input')
                ?.focus(),
        );
    };

    const move = (index: number, step: 1 | -1) => {
        const list = [...services];
        const [moved] = list.splice(index, 1);
        list.splice(index + step, 0, moved);
        setList(list);

        // Moving the card takes the focus off the button that was pressed.
        const button = document.activeElement;
        requestAnimationFrame(() => {
            const card = button?.closest('li');
            card?.scrollIntoView({ block: 'nearest' });
            // At the top or bottom of the list that button is disabled now.
            const target = button?.matches(':disabled')
                ? card?.querySelector('button')
                : button;
            (target as HTMLElement | null | undefined)?.focus();
        });
    };

    const remove = (service: ServiceItem) =>
        confirmAction({
            title: fill(t('ui_delete_title'), { name: titleOf(service) }),
            description: t(
                typeof service.id === 'string'
                    ? 'ui_unsaved_desc'
                    : 'lsv_delete_desc',
            ),
            confirmLabel: t('ui_delete'),
            run: (finish) => {
                setList(services.filter(({ id }) => id !== service.id));
                finish();
            },
        });

    const save = () =>
        patch('/admin/landing-services', {
            preserveScroll: true,
            onSuccess: (page) => {
                // New services now have an id, and the photos are uploaded. Saving the
                // old values again would delete those services and add them once more.
                const saved = page.props.services as ServiceItem[];
                const open = services.findIndex(({ id }) => id === openId);

                setDefaults({ services: saved });
                setData({ services: saved });
                setOpenId(saved[open]?.id ?? null);
                toast.success(t('lsv_saved'));
            },
            onError: (failed) => {
                // The first wrong field must be on screen to get the focus.
                const wrong = Object.keys(failed)
                    .map((name) => name.match(/^services\.(\d+)\./)?.[1])
                    .filter((index) => index !== undefined)
                    .map(Number);

                if (wrong.length > 0) {
                    setOpenId(services[Math.min(...wrong)].id);
                }
            },
        });

    return (
        <ListPage
            title={t('lsv_title')}
            description={t('lsv_desc')}
            tools={
                <Button
                    type="button"
                    variant="quiet"
                    size="touch"
                    disabled={processing}
                    onClick={addService}
                >
                    <Plus aria-hidden="true" />
                    {t('lsv_add')}
                </Button>
            }
        >
            <PageForm
                onSubmit={save}
                isDirty={isDirty}
                processing={processing}
                errors={errors}
                labels={labels}
                submitLabel={t('dash_update_all')}
            >
                <ol className="flex flex-col gap-4">
                    {services.map((service, index) => {
                        const isOpen = openId === service.id;
                        const [Icon] = ICONS[service.icon] ?? ICONS.Wind;
                        const hasError = Object.keys(errors).some((name) =>
                            name.startsWith(`services.${index}.`),
                        );

                        return (
                            <li
                                key={service.id}
                                className="scroll-my-24 rounded-3xl border border-line bg-panel p-4 sm:p-6"
                            >
                                <div className="flex flex-col gap-3 @4xl:flex-row @4xl:items-center @4xl:justify-between">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <Icon
                                            aria-hidden="true"
                                            className="mt-0.5 size-6 shrink-0 text-danger"
                                        />
                                        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                                            <h2 className="min-w-0 text-lg leading-snug font-bold wrap-anywhere">
                                                {index + 1}. {titleOf(service)}
                                            </h2>
                                            <StatusBadge
                                                tone={
                                                    service.is_active
                                                        ? 'success'
                                                        : 'neutral'
                                                }
                                            >
                                                {t(
                                                    service.is_active
                                                        ? 'lsv_shown'
                                                        : 'lsv_hidden',
                                                )}
                                            </StatusBadge>
                                            {hasError && (
                                                <StatusBadge tone="danger">
                                                    {t('lsv_has_error')}
                                                </StatusBadge>
                                            )}
                                        </div>
                                    </div>
                                    <div className="*:*:flex-auto *:flex-wrap">
                                        <RowActions
                                            rowName={titleOf(service)}
                                            actions={[
                                                {
                                                    label: t(
                                                        isOpen
                                                            ? 'ui_close'
                                                            : 'ui_edit',
                                                    ),
                                                    icon: isOpen
                                                        ? ChevronUp
                                                        : Pencil,
                                                    primary: true,
                                                    onSelect: () =>
                                                        setOpenId(
                                                            isOpen
                                                                ? null
                                                                : service.id,
                                                        ),
                                                },
                                                {
                                                    label: t('lsv_up'),
                                                    icon: ArrowUp,
                                                    primary: true,
                                                    disabled: index === 0,
                                                    onSelect: () =>
                                                        move(index, -1),
                                                },
                                                {
                                                    label: t('lsv_down'),
                                                    icon: ArrowDown,
                                                    primary: true,
                                                    disabled:
                                                        index ===
                                                        services.length - 1,
                                                    onSelect: () =>
                                                        move(index, 1),
                                                },
                                                {
                                                    label: t('ui_delete'),
                                                    icon: Trash2,
                                                    destructive: true,
                                                    onSelect: () =>
                                                        remove(service),
                                                },
                                            ]}
                                        />
                                    </div>
                                </div>

                                {isOpen && (
                                    <div className="mt-4 grid gap-4 border-t border-line pt-4 @3xl:grid-cols-2">
                                        {TEXT_FIELDS.map(([field, label]) => (
                                            <Field
                                                key={field}
                                                label={t(label)}
                                                required
                                                error={errorOf(index, field)}
                                            >
                                                {(control) =>
                                                    field.startsWith(
                                                        'title',
                                                    ) ? (
                                                        <Input
                                                            {...control}
                                                            maxLength={255}
                                                            value={
                                                                service[field]
                                                            }
                                                            onChange={(e) =>
                                                                change(index, {
                                                                    [field]:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            }
                                                        />
                                                    ) : (
                                                        <textarea
                                                            {...control}
                                                            rows={4}
                                                            value={
                                                                service[field]
                                                            }
                                                            onChange={(e) =>
                                                                change(index, {
                                                                    [field]:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            }
                                                        />
                                                    )
                                                }
                                            </Field>
                                        ))}
                                        <Field
                                            label={t('lsv_icon')}
                                            required
                                            error={errorOf(index, 'icon')}
                                        >
                                            {(control) => (
                                                <select
                                                    {...control}
                                                    value={service.icon}
                                                    onChange={(e) =>
                                                        change(index, {
                                                            icon: e.target
                                                                .value,
                                                        })
                                                    }
                                                >
                                                    {/* Keeps a name that is not in our list. */}
                                                    {!ICONS[service.icon] && (
                                                        <option>
                                                            {service.icon}
                                                        </option>
                                                    )}
                                                    {Object.entries(ICONS).map(
                                                        ([name, [, label]]) => (
                                                            <option
                                                                key={name}
                                                                value={name}
                                                            >
                                                                {t(label)}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            )}
                                        </Field>
                                        <ChoiceGroup
                                            label={t('lsv_visible')}
                                            required
                                            value={
                                                service.is_active ? 'yes' : 'no'
                                            }
                                            onChange={(value) =>
                                                change(index, {
                                                    is_active: value === 'yes',
                                                })
                                            }
                                            options={[
                                                ['yes', t('lsv_shown')],
                                                ['no', t('lsv_hidden')],
                                            ]}
                                            error={errorOf(index, 'is_active')}
                                        />
                                        <Field
                                            label={t('gal_photo')}
                                            required={false}
                                            hint={t('lsv_photo_hint')}
                                            error={errorOf(index, 'image_file')}
                                        >
                                            {(control) => (
                                                <FileInput
                                                    {...control}
                                                    file={
                                                        service.image_file ??
                                                        null
                                                    }
                                                    onChange={(image_file) =>
                                                        change(index, {
                                                            image_file,
                                                        })
                                                    }
                                                />
                                            )}
                                        </Field>
                                        <Photo
                                            file={service.image_file}
                                            url={service.image_url}
                                        />
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </PageForm>
        </ListPage>
    );
}

/** The chosen photo, or else the one on the website. */
function Photo({ file, url }: { file?: File | null; url: string | null }) {
    const { t } = useLanguage();
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result as string);
        reader.readAsDataURL(file);

        return () => {
            reader.onload = null;
            setPreview(null);
        };
    }, [file]);

    const source = file ? preview : url;

    return (
        <div className="flex flex-col gap-1.5">
            <p className="font-semibold">
                {t(file ? 'lsv_photo_new' : 'lsv_photo_now')}
            </p>
            {source ? (
                <img
                    src={source}
                    alt=""
                    className="aspect-video w-full max-w-md rounded-xl bg-soft object-cover"
                />
            ) : (
                <p>{t('lsv_photo_none')}</p>
            )}
        </div>
    );
}

LandingServices.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'lsv_title', href: '/admin/landing-services' },
    ],
};
