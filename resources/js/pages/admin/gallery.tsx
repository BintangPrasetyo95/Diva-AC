import { router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PhotoFormModal } from '@/components/admin/gallery/PhotoFormModal';
import type { GalleryPhoto } from '@/components/admin/gallery/PhotoFormModal';
import { confirmAction } from '@/components/admin/ui/confirm-action';
import { RowActions } from '@/components/admin/ui/DataList';
import { ListPage } from '@/components/admin/ui/ListPage';
import { useLanguage } from '@/hooks/use-language';
import { fill, formatDate } from '@/lib/utils';

export default function GalleryManager({ images }: { images: GalleryPhoto[] }) {
    const { t, language } = useLanguage();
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
        <>
            <ListPage
                title={t('gal_page_title')}
                description={t('gal_desc')}
                action={{
                    label: t('gal_add'),
                    icon: Plus,
                    onClick: () => openForm(null),
                }}
            >
                {images.length === 0 ? (
                    <p className="rounded-3xl border border-line bg-panel px-6 py-16 text-center text-ink-soft">
                        {t('gal_empty')}
                    </p>
                ) : (
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4">
                        {images.map((photo) => (
                            <li
                                key={photo.id}
                                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel"
                            >
                                <img
                                    src={photo.image_url}
                                    alt={nameOf(photo)}
                                    loading="lazy"
                                    className="aspect-video w-full bg-soft object-cover"
                                />
                                <div className="flex flex-1 flex-col gap-1 p-4">
                                    <h2 className="text-lg leading-snug font-bold wrap-anywhere">
                                        {nameOf(photo)}
                                    </h2>
                                    <p className="text-ink-soft">
                                        {fill(t('gal_date'), {
                                            date: formatDate(
                                                photo.created_at,
                                                language,
                                            ),
                                        })}
                                    </p>
                                    <div className="mt-auto pt-3 *:*:flex-auto">
                                        <RowActions
                                            rowName={nameOf(photo)}
                                            actions={[
                                                {
                                                    label: t('ui_edit'),
                                                    icon: Pencil,
                                                    primary: true,
                                                    onSelect: () =>
                                                        openForm(photo),
                                                },
                                                {
                                                    label: t('ui_delete'),
                                                    icon: Trash2,
                                                    destructive: true,
                                                    onSelect: () =>
                                                        deletePhoto(photo),
                                                },
                                            ]}
                                        />
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </ListPage>

            <PhotoFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                editingPhoto={editingPhoto}
            />
        </>
    );
}

GalleryManager.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'gal_page_title', href: '/admin/gallery' },
    ],
};
