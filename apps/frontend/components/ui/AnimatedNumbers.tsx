"use client";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

interface AnimatedNumbersProps {
    value: number;
    /** Seconds the count takes. */
    duration?: number;
    formatValue?: (value: number) => string;
    className?: string;
}

/** Counts up from zero to the value. */
export function AnimatedNumbers({
    value,
    duration = 1,
    formatValue = (value) => value.toLocaleString(),
    className,
}: AnimatedNumbersProps) {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const start = performance.now();
        let frame = requestAnimationFrame(function step(now) {
            const progress = Math.min((now - start) / (duration * 1000), 1);
            const eased = 1 - (1 - progress) ** 3;
            if (ref.current) {
                ref.current.textContent = formatValue(value * eased);
            }
            if (progress < 1) frame = requestAnimationFrame(step);
        });
        return () => cancelAnimationFrame(frame);
    }, [value, formatValue, duration]);

    return (
        <span ref={ref} className={cn("tabular-nums", className)}>
            {formatValue(value)}
        </span>
    );
}
