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

/** Check results over time, oldest first. Missing results show as grey. */
export function HistoryBars({
    bars,
    length,
    className,
}: {
    bars: { good: boolean; title: string }[];
    length: number;
    className?: string;
}) {
    const failed = bars.filter((bar) => !bar.good).length;
    return (
        <div
            role="img"
            aria-label={`${bars.length} results, ${failed} failed`}
            className={cn("flex h-8 gap-[3px]", className)}
        >
            {Array.from({ length }, (_, index) => {
                const bar = bars[index - (length - bars.length)];
                return (
                    <span
                        key={index}
                        title={bar?.title ?? "No data"}
                        className={cn(
                            "min-w-0 flex-1 rounded-[2px]",
                            !bar
                                ? DOT.none
                                : bar.good
                                  ? "bg-success/75"
                                  : DOT.bad,
                        )}
                    />
                );
            })}
        </div>
    );
}
