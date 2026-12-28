import { m, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/hooks/use-language';
import { useIsLite } from '@/hooks/use-performance';

function Lightbox({
    images,
    index,
    onClose,
}: {
    images: string[];
    index: number;
    onClose: () => void;
}) {
    const [current, setCurrent] = useState(index);

    const prev = () =>
        setCurrent((c) => (c - 1 + images.length) % images.length);
    const next = () => setCurrent((c) => (c + 1) % images.length);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowLeft') {
            prev();
        }

        if (e.key === 'ArrowRight') {
            next();
        }

        if (e.key === 'Escape') {
            onClose();
        }
    };

    return (
        <m.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
            onClick={onClose}
            onKeyDown={handleKeyDown}
            tabIndex={-1}
        >
            <button
                className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                onClick={onClose}
            >
                <X className="size-5" />
            </button>

            <button
                className="absolute left-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                onClick={(e) => {
                    e.stopPropagation();
                    prev();
                }}
            >
                <ChevronLeft className="size-6" />
            </button>

            <AnimatePresence mode="wait">
                <m.img
                    key={current}
                    src={images[current]}
                    alt={`Gallery image ${current + 1}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="max-h-[85dvh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                />
            </AnimatePresence>

            <button
                className="absolute right-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                onClick={(e) => {
                    e.stopPropagation();
                    next();
                }}
            >
                <ChevronRight className="size-6" />
            </button>

            <p className="absolute bottom-4 text-sm text-white/50">
                {current + 1} / {images.length}
            </p>
        </m.div>
    );
}

const MarqueeRow = ({
    images,
    allImages,
    direction = 'left',
    isFirst = false,
    onImageClick,
}: {
    images: string[];
    allImages: string[];
    direction?: 'left' | 'right';
    isFirst?: boolean;
    onImageClick: (globalIndex: number) => void;
}) => {
    const isLite = useIsLite();

    // Without movement people scroll the row themselves, and need no second copy.
    return (
        <div
            className={`flex w-full pb-4 ${isLite ? 'overflow-x-auto' : 'overflow-hidden'}`}
        >
            <m.div
                className="flex w-max"
                style={isLite ? undefined : { willChange: 'transform' }}
                animate={{
                    x: isLite
                        ? '0%'
                        : direction === 'left'
                          ? ['0%', '-50%']
                          : ['-50%', '0%'],
                }}
                transition={{
                    duration: 40,
                    ease: 'linear',
                    repeat: Infinity,
                }}
            >
                {(isLite ? [0] : [0, 1]).map((i) => (
                    <div key={i} className="flex flex-nowrap">
                        {images.map((src, idx) => (
                            <div key={idx} className="shrink-0 px-2">
                                <m.div
                                    whileHover={{
                                        scale: 1.02,
                                        transition: {
                                            duration: 0.15,
                                            ease: 'easeOut',
                                        },
                                    }}
                                    className="relative aspect-square w-[200px] cursor-zoom-in overflow-hidden rounded-2xl bg-gray-100 sm:w-[250px] md:w-[300px] lg:w-[350px] dark:bg-zinc-900"
                                    onClick={() =>
                                        onImageClick(allImages.indexOf(src))
                                    }
                                >
                                    <img
                                        src={src}
                                        alt={`Gallery image ${idx + 1}`}
                                        width={350}
                                        height={350}
                                        sizes="(max-width: 640px) 200px, (max-width: 768px) 250px, (max-width: 1024px) 300px, 350px"
                                        className="h-full w-full object-cover"
                                        loading={
                                            isFirst && i === 0 && idx === 0
                                                ? undefined
                                                : 'lazy'
                                        }
                                        decoding="async"
                                        fetchPriority={
                                            isFirst && i === 0 && idx === 0
                                                ? 'high'
                                                : undefined
                                        }
                                    />
                                </m.div>
                            </div>
                        ))}
                    </div>
                ))}
            </m.div>
        </div>
    );
};

interface GalleryItem {
    id: number;
    image_path: string;
    image_url: string;
    title: string | null;
    description: string | null;
    order: number;
}

const STATIC_IMAGES = [
    '/img/gallery/g1.jpg',
    '/img/gallery/g2.jpg',
    '/img/gallery/g3.jpg',
    '/img/gallery/g4.jpg',
    '/img/gallery/g5.jpg',
    '/img/gallery/g6.jpg',
    '/img/gallery/g7.jpg',
    '/img/gallery/g8.jpg',
    '/img/gallery/g9.jpg',
    '/img/gallery/g10.jpg',
];

export default function Gallery({ items = [] }: { items?: GalleryItem[] }) {
    const { t } = useLanguage();
    const [showAll, setShowAll] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

    // Combine database images with static images if no dynamic images exist
    const displayImages =
        items.length > 0 ? items.map((item) => item.image_url) : STATIC_IMAGES;

    const row1Images = displayImages.slice(0, 5);
    const row2Images = displayImages.slice(5, 10);
    const remainingImages = displayImages.slice(10);

    return (
        <>
            {lightboxIndex !== null &&
                createPortal(
                    <AnimatePresence>
                        <Lightbox
                            images={displayImages}
                            index={lightboxIndex}
                            onClose={() => setLightboxIndex(null)}
                        />
                    </AnimatePresence>,
                    document.body,
                )}

            <m.section
                initial={{ opacity: 0.3 }}
                whileInView={{ opacity: 1 }}
                viewport={{ amount: 0.3, margin: '-100px' }}
                transition={{ duration: 0.8 }}
                className="overflow-hidden"
            >
                <div className="flex w-full flex-col gap-2">
                    {row1Images.length > 0 && (
                        <MarqueeRow
                            images={row1Images}
                            allImages={displayImages}
                            direction="right"
                            isFirst
                            onImageClick={setLightboxIndex}
                        />
                    )}
                    {row2Images.length > 0 && (
                        <MarqueeRow
                            images={row2Images}
                            allImages={displayImages}
                            direction="left"
                            onImageClick={setLightboxIndex}
                        />
                    )}
                </div>

                <div className="mx-auto max-w-6xl px-6">
                    {remainingImages.length > 0 && (
                        <div className="mt-12 text-center">
                            <button
                                onClick={() => setShowAll(!showAll)}
                                className="inline-flex items-center justify-center rounded-full bg-[#1b1b18] px-8 py-3 text-sm font-medium text-white transition-all hover:bg-[#1b1b18]/90 dark:bg-white dark:text-[#1b1b18] dark:hover:bg-white/90"
                            >
                                {showAll ? t('see_less') : t('see_more')}
                            </button>
                        </div>
                    )}

                    <AnimatePresence>
                        {showAll && remainingImages.length > 0 && (
                            <m.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5"
                            >
                                {remainingImages.map((src, index) => (
                                    <m.div
                                        key={src}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{
                                            opacity: 1,
                                            scale: 1,
                                            transition: { duration: 0.3 },
                                        }}
                                        exit={{
                                            opacity: 0,
                                            scale: 0.9,
                                            transition: { duration: 0.3 },
                                        }}
                                        whileHover={{
                                            scale: 1.02,
                                            transition: {
                                                duration: 0.15,
                                                ease: 'easeOut',
                                            },
                                        }}
                                        className="relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl bg-gray-100 dark:bg-zinc-900"
                                        onClick={() =>
                                            setLightboxIndex(10 + index)
                                        }
                                    >
                                        <img
                                            src={src}
                                            alt={`Gallery extra image ${index + 1}`}
                                            width={350}
                                            height={350}
                                            loading="lazy"
                                            decoding="async"
                                            className="h-full w-full object-cover"
                                        />
                                    </m.div>
                                ))}
                            </m.div>
                        )}
                    </AnimatePresence>
                </div>
            </m.section>
        </>
    );
}
