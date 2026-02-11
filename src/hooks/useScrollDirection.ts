import { useState, useEffect } from 'react';

export type ScrollDirection = 'up' | 'down' | null;

interface UseScrollDirectionOptions {
    threshold?: number;
    scrollingElement?: HTMLElement | null;
}

export function useScrollDirection({
    threshold = 10,
    scrollingElement = null,
}: UseScrollDirectionOptions = {}): ScrollDirection {
    const [scrollDirection, setScrollDirection] = useState<ScrollDirection>(null);

    useEffect(() => {
        let lastScrollY = scrollingElement ? scrollingElement.scrollTop : window.pageYOffset;
        let ticking = false;

        const updateScrollDirection = () => {
            const scrollY = scrollingElement ? scrollingElement.scrollTop : window.pageYOffset;

            if (Math.abs(scrollY - lastScrollY) < threshold) {
                ticking = false;
                return;
            }

            setScrollDirection(scrollY > lastScrollY ? 'down' : 'up');
            lastScrollY = scrollY > 0 ? scrollY : 0;
            ticking = false;
        };

        const onScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(updateScrollDirection);
                ticking = true;
            }
        };

        const element = scrollingElement || window;
        element.addEventListener('scroll', onScroll as any);

        return () => element.removeEventListener('scroll', onScroll as any);
    }, [threshold, scrollingElement]);

    return scrollDirection;
}
