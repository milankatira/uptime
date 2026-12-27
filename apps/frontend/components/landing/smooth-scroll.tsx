"use client";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Wheel scrolling glides to a stop, and links to a section glide there. Touch
 * screens keep their own scrolling, and reduced motion keeps the browser's.
 */
export function SmoothScroll() {
    useEffect(() => {
        const skip = matchMedia(
            "(prefers-reduced-motion: reduce), (pointer: coarse)",
        );
        if (skip.matches) return;
        let stop: (() => void) | undefined;
        let left = false;
        import("lenis").then(
            ({ default: Lenis }) => {
                if (left) return;
                const lenis = new Lenis({
                    autoRaf: true,
                    lerp: 0.1,
                    anchors: true,
                });
                stop = () => lenis.destroy();
            },
            () => {
                // Offline: the browser's own scrolling still works.
            },
        );
        return () => {
            left = true;
            stop?.();
        };
    }, []);
    return null;
}
