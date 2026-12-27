"use client";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

/**
 * Fades its content in the first time it scrolls into view. The server sends it
 * visible, and only parts below the fold are hidden, so nothing depends on this
 * running and nothing on screen flashes.
 */
export function Reveal({
    delay = 0,
    className,
    ...props
}: React.ComponentProps<"div"> & { delay?: number }) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = ref.current!;
        if (
            matchMedia("(prefers-reduced-motion: reduce)").matches ||
            element.getBoundingClientRect().top < innerHeight
        ) {
            return;
        }
        element.dataset.reveal = "waiting";
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                element.dataset.reveal = "shown";
                observer.disconnect();
            },
            { rootMargin: "0px 0px -12% 0px" },
        );
        observer.observe(element);
        return () => {
            observer.disconnect();
            delete element.dataset.reveal;
        };
    }, []);

    return (
        <div
            ref={ref}
            className={cn("reveal", className)}
            style={{ transitionDelay: `${delay}ms` }}
            {...props}
        />
    );
}
