import { Head, router } from '@inertiajs/react';
import { m, LazyMotion, domAnimation } from 'framer-motion';
import { Image as ImageIcon, Plus, Trash2, Edit2 } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { PhotoFormModal } from '@/components/admin/gallery/PhotoFormModal';
import type { GalleryPhoto } from '@/components/admin/gallery/PhotoFormModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { useLanguage } from '@/hooks/use-language';
import { fill } from '@/lib/utils';

interface Props {
    images: GalleryPhoto[];
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1 },
    },
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: { type: 'spring' as const, stiffness: 100, damping: 12 },
    },
};

export default function GalleryManager({ images }: Props) {
    const { t } = useLanguage();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null);

    const openForm = (photo: GalleryPhoto | null) => {
        setEditingPhoto(photo);
        setIsFormOpen(true);
    };

    const nameOf = (photo: GalleryPhoto) =>
        photo.title || fill(t('gal_photo_name'), { id: photo.id });

    const deletePhoto = (photo: GalleryPhoto) => {
        const name = nameOf(photo);

        confirmAction({
            title: fill(t('ui_delete_title'), { name }),
            description: t('gal_delete_desc'),
            confirmLabel: t('ui_delete'),
            run: (finish) =>
                router.delete(`/admin/gallery/${photo.id}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        toast.success(fill(t('ui_deleted'), { name }));
                    },
                    onError: () => {
                        toast.error(fill(t('ui_delete_failed'), { name }));
                    },
                    onFinish: finish,
                }),
        });
    };

    return (
        <LazyMotion features={domAnimation}>
            <Head title={t('dash_gallery_manager')} />

            <m.div
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="flex flex-col gap-8 p-6 lg:p-8"
            >
                <m.div
                    variants={itemVariants}
                    className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
                >
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-[#1b1b18] uppercase dark:text-white">
                            Gallery{' '}
                            <span className="text-red-600">Manager</span>
                        </h1>
                        <p className="text-sm text-[#1b1b18]/50 dark:text-white/50">
                            {t('dash_gallery_desc')}
                        </p>
                    </div>

                    <button
                        onClick={() => openForm(null)}
                        className="flex h-10 items-center gap-2 rounded-full bg-red-600 px-6 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:bg-red-700 active:scale-95"
                    >
                        <Plus className="size-4" />
                        {t('dash_add_new')}
                    </button>
                </m.div>

                {images.length === 0 ? (
                    <m.div
                        variants={itemVariants}
                        className="flex flex-col items-center justify-center py-20 text-center"
                    >
                        <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-[#1b1b18]/5 dark:bg-white/5">
                            <ImageIcon className="size-10 text-[#1b1b18]/20 dark:text-white/20" />
                        </div>
                        <p className="text-xs font-bold tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                            {t('dash_no_images')}
                        </p>
                    </m.div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {images.map((img) => (
                            <m.div
                                key={img.id}
                                variants={itemVariants}
                                layout
                                className="group relative overflow-hidden rounded-3xl border border-[#1b1b18]/5 bg-white shadow-sm transition-all hover:shadow-xl dark:border-white/5 dark:bg-[#121212]"
                            >
                                <div className="relative aspect-video overflow-hidden bg-[#1b1b18]/5 dark:bg-white/5">
                                    <img
                                        src={img.image_url}
                                        alt={img.title || ''}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/40 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                                        <button
                                            type="button"
                                            aria-label={fill(
                                                t('ui_edit_name'),
                                                { name: nameOf(img) },
                                            )}
                                            onClick={() => openForm(img)}
                                            className="flex size-12 items-center justify-center rounded-full bg-white text-[#1b1b18] shadow-lg transition-colors hover:bg-red-600 hover:text-white"
                                        >
                                            <Edit2 className="size-5" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label={fill(
                                                t('ui_delete_name'),
                                                { name: nameOf(img) },
                                            )}
                                            onClick={() => deletePhoto(img)}
                                            className="flex size-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-colors hover:bg-red-700"
                                        >
                                            <Trash2 className="size-5" />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between p-4">
                                    <div className="min-w-0 flex-1 pr-4">
                                        <p className="truncate text-sm font-bold text-[#1b1b18] uppercase dark:text-white">
                                            {nameOf(img)}
                                        </p>
                                        <p className="text-[10px] tracking-widest text-[#1b1b18]/40 uppercase dark:text-white/40">
                                            Added{' '}
                                            {new Date(
                                                img.created_at,
                                            ).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </m.div>
                        ))}
                    </div>
                )}
            </m.div>

            <PhotoFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                editingPhoto={editingPhoto}
            />
        </LazyMotion>
    );
}
