"use client";
import { cn } from "@/lib/utils";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const LINKS = [
    { label: "Features", id: "features" },
    { label: "Status pages", id: "status" },
    { label: "How it works", id: "start" },
    { label: "Questions", id: "questions" },
];

/** The section on screen, or undefined above the first one. */
function useCurrentSection() {
    const [current, setCurrent] = useState<string>();
    useEffect(() => {
        const update = () =>
            setCurrent(
                LINKS.findLast(({ id }) => {
                    const section = document.getElementById(id);
                    return (
                        section &&
                        section.getBoundingClientRect().top < innerHeight * 0.4
                    );
                })?.id,
            );
        update();
        addEventListener("scroll", update, { passive: true });
        addEventListener("resize", update);
        return () => {
            removeEventListener("scroll", update);
            removeEventListener("resize", update);
        };
    }, []);
    return current;
}

/** Links to each section. A soft pill slides to the one on screen. */
export function SectionLinks({ className }: { className?: string }) {
    const nav = useRef<HTMLElement>(null);
    const current = useCurrentSection();
    const [pill, setPill] = useState({ x: 0, width: 0 });

    useLayoutEffect(() => {
        const place = () => {
            const link =
                nav.current?.querySelector<HTMLElement>("[aria-current]");
            if (link) setPill({ x: link.offsetLeft, width: link.offsetWidth });
        };
        place();
        // Text gets a new width when the web font arrives.
        const observer = new ResizeObserver(place);
        observer.observe(nav.current!);
        return () => observer.disconnect();
    }, [current]);

    return (
        <nav
            ref={nav}
            aria-label="Main"
            className={cn("relative flex items-center text-[15px]", className)}
        >
            <span
                aria-hidden
                className={cn(
                    "bg-foreground/8 absolute inset-y-0.5 left-0 rounded-full transition-[translate,width,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                    !current && "opacity-0",
                )}
                style={{ width: pill.width, translate: `${pill.x}px` }}
            />
            {LINKS.map(({ label, id }) => (
                <a
                    key={id}
                    href={`#${id}`}
                    aria-current={current === id ? "true" : undefined}
                    className={cn(
                        "hover:text-foreground relative rounded-full px-4 py-2.5 whitespace-nowrap transition-colors duration-200",
                        current === id
                            ? "text-foreground font-medium"
                            : "text-muted-foreground",
                    )}
                >
                    {label}
                </a>
            ))}
        </nav>
    );
}
