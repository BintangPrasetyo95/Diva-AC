import { useForm } from '@inertiajs/react';
import React from 'react';
import { toast } from 'sonner';
import { ErrorSummary } from '@/components/admin/ui/ErrorSummary';
import { Field } from '@/components/admin/ui/Field';
import { FileInput } from '@/components/admin/ui/FileInput';
import { Modal } from '@/components/Modal';
import { Input } from '@/components/ui/input';
import { useFillForm } from '@/hooks/use-fill-form';
import { useLanguage } from '@/hooks/use-language';

export interface GalleryPhoto {
    id: number;
    image_url: string;
    title: string | null;
    description: string | null;
    created_at: string;
}

interface PhotoFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    /** null: a new photo. The server cannot replace the file of a saved one. */
    editingPhoto: GalleryPhoto | null;
}

const EMPTY = { image: null as File | null, title: '', description: '' };

export function PhotoFormModal({
    isOpen,
    onClose,
    editingPhoto,
}: PhotoFormModalProps) {
    const { t } = useLanguage();

    const {
        data,
        setData,
        setDefaults,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        isDirty,
    } = useForm(EMPTY);

    useFillForm(
        { clearErrors, setDefaults, setData },
        isOpen,
        editingPhoto?.id,
        () => ({
            image: null,
            title: editingPhoto?.title ?? '',
            // Not on screen, but the server would clear it.
            description: editingPhoto?.description ?? '',
        }),
    );

    const handleSubmit = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                toast.success(t(editingPhoto ? 'gal_updated' : 'gal_added'));
            },
        };

        if (editingPhoto) {
            patch(`/admin/gallery/${editingPhoto.id}`, options);
        } else {
            post('/admin/gallery', options);
        }
    };

    const labels = { image: t('gal_photo'), title: t('gal_title') };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isDirty={isDirty}
            title={t(editingPhoto ? 'gal_edit' : 'gal_add')}
            onSubmit={handleSubmit}
            processing={processing}
        >
            <div className="space-y-5">
                <ErrorSummary errors={errors} labels={labels} />

                {editingPhoto ? (
                    <img
                        src={editingPhoto.image_url}
                        alt={editingPhoto.title ?? ''}
                        className="aspect-video w-full rounded-xl bg-soft object-cover"
                    />
                ) : (
                    <Field
                        label={labels.image}
                        required
                        hint={t('gal_photo_hint')}
                        error={errors.image}
                    >
                        {(control) => (
                            <FileInput
                                {...control}
                                file={data.image}
                                onChange={(file) => setData('image', file)}
                            />
                        )}
                    </Field>
                )}

                <Field
                    label={labels.title}
                    required={false}
                    error={errors.title}
                >
                    {(control) => (
                        <Input
                            {...control}
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder={t('placeholder_gallery')}
                            autoComplete="off"
                        />
                    )}
                </Field>
            </div>
        </Modal>
    );
}
