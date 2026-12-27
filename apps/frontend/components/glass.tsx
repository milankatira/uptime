import { cn } from "@/lib/utils";

/** A glass frame around a panel, lit along its top edge. */
export function Glass({
    className,
    children,
}: {
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div
            className={cn("glass-frame rounded-[22px] p-1.5 sm:p-2", className)}
        >
            {children}
        </div>
    );
}

/** Soft light behind the top of a page, for the glass to catch. */
export function Glow({ down = false }: { down?: boolean }) {
    return (
        <div
            aria-hidden
            className={cn(
                "animate-in fade-in pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] opacity-80 duration-1000",
                down
                    ? "bg-[radial-gradient(60%_60%_at_50%_20%,var(--glow-down),transparent)]"
                    : "bg-[radial-gradient(60%_60%_at_50%_20%,var(--glow),transparent)]",
            )}
        />
    );
}
