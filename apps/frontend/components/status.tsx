import { cn } from "@/lib/utils";

export type Tone = "good" | "warning" | "bad" | "none";

const DOT: Record<Tone, string> = {
    good: "bg-success",
    warning: "bg-warning",
    bad: "bg-destructive",
    none: "bg-no-data",
};
const TEXT: Record<Tone, string> = {
    good: "text-success",
    warning: "text-warning",
    bad: "text-destructive",
    none: "text-muted-foreground",
};

/** A colored dot with the status in words, so color is never the only cue. */
export function Status({
    tone,
    children,
    className,
}: {
    tone: Tone;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-2 font-medium whitespace-nowrap",
                TEXT[tone],
                className,
            )}
        >
            <span
                className={cn(
                    "size-2 shrink-0 rounded-full",
                    DOT[tone],
                    tone === "bad" && "animate-live",
                )}
            />
            {children}
        </span>
    );
}

export interface Bar {
    good: boolean;
    title?: string;
}

/** Turns "uud" into two good checks and a failed one. For examples. */
export const barsFrom = (pattern: string): Bar[] =>
    [...pattern].map((check) => ({ good: check === "u" }));

/**
 * Check results over time, oldest first. A failed check is taller as well as
 * coral, so color is never the only cue. Missing results show as grey.
 */
export function HistoryBars({
    bars,
    length = bars.length,
    label,
    className,
}: {
    bars: Bar[];
    length?: number;
    /** Read aloud instead of the counts. Empty hides decorative bars. */
    label?: string;
    className?: string;
}) {
    const failed = bars.filter((bar) => !bar.good).length;
    return (
        <div
            {...(label === ""
                ? { "aria-hidden": true }
                : {
                      role: "img",
                      "aria-label":
                          label ??
                          `${bars.length} results, ${failed} failed`,
                  })}
            className={cn("flex h-8 w-full items-center gap-[3px]", className)}
        >
            {Array.from({ length }, (_, index) => {
                const bar = bars[index - (length - bars.length)];
                return (
                    <span
                        key={index}
                        title={bar ? bar.title : "No data"}
                        style={{ animationDelay: `${index * 6}ms` }}
                        className={cn(
                            "animate-bar min-w-px flex-1 rounded-[3px] transition-[height,background-color] duration-300",
                            bar && !bar.good ? "h-full" : "h-[62%]",
                            !bar ? DOT.none : bar.good ? DOT.good : DOT.bad,
                        )}
                    />
                );
            })}
        </div>
    );
}
