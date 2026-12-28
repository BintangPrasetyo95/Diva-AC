import { useAppearance } from '@/hooks/use-appearance';

/** A picture of ThreeScene for the performance mode. Scrolls away with the first screen. */
export default function CarStill() {
    const { resolvedAppearance } = useAppearance();

    return (
        <picture>
            <source
                media="(orientation: portrait)"
                srcSet={`/img/car-tall-${resolvedAppearance}.webp`}
            />
            <img
                src={`/img/car-wide-${resolvedAppearance}.webp`}
                alt=""
                fetchPriority="high"
                className="pointer-events-none absolute inset-x-0 top-0 h-screen w-full object-cover"
            />
        </picture>
    );
}
