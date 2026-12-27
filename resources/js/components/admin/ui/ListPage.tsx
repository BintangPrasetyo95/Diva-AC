import { Head } from '@inertiajs/react';
import type { Variants } from 'framer-motion';
import { m, LazyMotion, domAnimation } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import React from 'react';
import { Field } from '@/components/admin/ui/Field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/hooks/use-language';

const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
            type: 'spring',
            stiffness: 100,
            damping: 12,
        },
    },
};

interface ListPageProps {
    /** The first word is black, the rest red. */
    title: string;
    description: string;
    /** The main button of the page. */
    action?: { label: string; icon: LucideIcon; onClick: () => void };
    /** Label and value of each summary tile. */
    stats?: [label: string, value: React.ReactNode][];
    /** ListTools and DataList. Put dialogs outside the page. */
    children: React.ReactNode;
}

/** The frame of an admin list page: heading, main button and summary. See docs/admin-ux.md. */
export function ListPage({
    title,
    description,
    action,
    stats,
    children,
}: ListPageProps) {
    const [firstWord, ...otherWords] = title.split(' ');

    return (
        <LazyMotion features={domAnimation}>
            <Head title={title} />

            <m.div
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="@container flex flex-col gap-4 p-4 text-base text-ink sm:gap-6 sm:p-6 lg:p-8"
            >
                <m.div
                    variants={itemVariants}
                    className="flex flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:justify-between"
                >
                    <div>
                        <h1 className="text-2xl font-black tracking-tight uppercase sm:text-3xl">
                            {firstWord}{' '}
                            <span className="text-red-600">
                                {otherWords.join(' ')}
                            </span>
                        </h1>
                        {/* Only read aloud on phones: the list should start high. */}
                        <p className="text-ink-soft max-sm:sr-only">
                            {description}
                        </p>
                    </div>
                    {action && (
                        <Button
                            type="button"
                            variant="brand"
                            size="touch"
                            onClick={action.onClick}
                        >
                            <action.icon aria-hidden="true" />
                            {action.label}
                        </Button>
                    )}
                </m.div>

                {/* Two tiles in a row on phones, so that the list starts higher up. */}
                {stats && (
                    <m.dl
                        variants={itemVariants}
                        className="grid grid-cols-2 gap-2 @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:grid-cols-none @2xl:gap-4"
                    >
                        {stats.map(([label, value]) => (
                            <div
                                key={label}
                                className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-2xl border border-line bg-panel px-3 py-2 last:odd:col-span-2 @2xl:flex-col @2xl:px-5 @2xl:py-4 @2xl:last:odd:col-span-1"
                            >
                                <dt className="text-ink-soft">{label}</dt>
                                <dd className="text-xl font-bold">{value}</dd>
                            </div>
                        ))}
                    </m.dl>
                )}

                <m.div
                    variants={itemVariants}
                    className="flex flex-col gap-4 sm:gap-6"
                >
                    {children}
                </m.div>
            </m.div>
        </LazyMotion>
    );
}

interface Choice {
    value: string;
    onChange: (value: string) => void;
    options: [value: string, label: string][];
}

interface ListToolsProps {
    search: string;
    onSearch: (value: string) => void;
    /** Says what can be searched: "Cari nama atau kategori". */
    searchLabel: string;
    /** The first option is "All". */
    filter?: Choice;
    sort: {
        config: { key: string; direction: 'asc' | 'desc' };
        onChange: (config: { key: string; direction: 'asc' | 'desc' }) => void;
        /** "column:direction". Cards have no headings: list every sort of the table. */
        options: Choice['options'];
    };
}

/** Search, filter and sort above a list. */
export function ListTools({
    search,
    onSearch,
    searchLabel,
    filter,
    sort,
}: ListToolsProps) {
    const { t } = useLanguage();

    return (
        <div
            className={`grid gap-3 @2xl:grid-cols-2 @2xl:gap-x-4 ${filter ? '@min-[340px]:grid-cols-2 @min-[62.5rem]:grid-cols-[1fr_16rem_18rem]' : '@min-[62.5rem]:grid-cols-[1fr_18rem]'}`}
        >
            <Field
                label={searchLabel}
                className={
                    filter
                        ? '@min-[340px]:col-span-2 @min-[62.5rem]:col-span-1'
                        : undefined
                }
            >
                {(control) => (
                    <Input
                        {...control}
                        type="search"
                        value={search}
                        onChange={(e) => onSearch(e.target.value)}
                        autoComplete="off"
                    />
                )}
            </Field>
            {filter && <ChoiceField label={t('ui_show')} {...filter} />}
            <ChoiceField
                label={t('dash_sort')}
                value={`${sort.config.key}:${sort.config.direction}`}
                onChange={(value) => {
                    const [key, direction] = value.split(':');
                    sort.onChange({
                        key,
                        direction: direction as 'asc' | 'desc',
                    });
                }}
                options={sort.options}
            />
        </div>
    );
}

function ChoiceField({
    label,
    value,
    onChange,
    options,
}: Choice & { label: string }) {
    return (
        <Field label={label}>
            {(control) => (
                <select
                    {...control}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                >
                    {options.map(([option, optionLabel]) => (
                        <option key={option} value={option}>
                            {optionLabel}
                        </option>
                    ))}
                </select>
            )}
        </Field>
    );
}
