"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Plays an animation while it is on screen. It starts paused for people who
 * prefer reduced motion, who can still press play.
 */
export function useAutoplay<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [playing, setPlaying] = useState(false);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        const follow = () => setPlaying(!reduced.matches);
        follow();
        reduced.addEventListener("change", follow);
        const observer = new IntersectionObserver(([entry]) =>
            setVisible(entry.isIntersecting),
        );
        observer.observe(ref.current!);
        return () => {
            reduced.removeEventListener("change", follow);
            observer.disconnect();
        };
    }, []);

    return {
        ref,
        /** What the person chose, for the button. */
        playing,
        /** Whether it should move right now. */
        running: playing && visible,
        toggle: () => setPlaying(!playing),
    };
}
