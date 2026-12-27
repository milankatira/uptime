import { cn } from "@/lib/utils";

/** The second half of a heading, in the serif italic. */
export function Italic({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            className={cn(
                "font-serif text-[1.1em] leading-none font-normal tracking-[-0.01em] italic",
                className,
            )}
            {...props}
        />
    );
}
