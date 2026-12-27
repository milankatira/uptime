import { cn } from "@/lib/utils";

const COLORS = ["#9ad9c0", "#f7b7a6", "#c9cdd6", "#ebd48f"];

const initials = (name: string) =>
    name
        .split(/[\s@.]+/)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("");

/** Initials on a color. `index` picks it, so a list never looks uniform. */
export function Avatar({
    name,
    index = 0,
    className,
}: {
    name: string;
    index?: number;
    className?: string;
}) {
    return (
        <span
            aria-hidden
            className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-[#08090b]",
                className,
            )}
            style={{ background: COLORS[index % COLORS.length] }}
        >
            {initials(name)}
        </span>
    );
}
