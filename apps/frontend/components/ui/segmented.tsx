"use client";
import { ToggleGroup } from "radix-ui";
import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** A row of options where one is always selected. A pill slides to it. */
export function Segmented<T extends string>({
    label,
    options,
    value,
    onChange,
    className,
}: {
    label: string;
    options: readonly { value: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
    className?: string;
}) {
    const root = useRef<HTMLDivElement>(null);
    const [pill, setPill] = useState<{ x: number; width: number }>();

    useLayoutEffect(() => {
        const place = () => {
            const selected = root.current?.querySelector<HTMLElement>(
                "[data-state=on]",
            );
            if (selected) {
                setPill({ x: selected.offsetLeft, width: selected.offsetWidth });
            }
        };
        place();
        // Text gets a new width when the web font arrives.
        const observer = new ResizeObserver(place);
        observer.observe(root.current!);
        return () => observer.disconnect();
    }, [value]);

    return (
        <ToggleGroup.Root
            ref={root}
            type="single"
            aria-label={label}
            value={value}
            // Pressing the selected option would otherwise clear it.
            onValueChange={(next) => next && onChange(next as T)}
            className={cn(
                "bg-muted relative inline-flex max-w-full self-start rounded-full p-1",
                className,
            )}
        >
            {pill && (
                <span
                    aria-hidden
                    className="bg-primary absolute top-1 bottom-1 left-0 rounded-full transition-[translate,width] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                    style={{ width: pill.width, translate: `${pill.x}px` }}
                />
            )}
            {options.map((option) => (
                <ToggleGroup.Item
                    key={option.value}
                    value={option.value}
                    className="text-muted-foreground hover:text-foreground data-[state=on]:text-primary-foreground focus-visible:ring-ring/50 relative min-h-10 rounded-full px-[18px] text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:rounded-full focus-visible:ring-[3px]"
                >
                    {option.label}
                </ToggleGroup.Item>
            ))}
        </ToggleGroup.Root>
    );
}
