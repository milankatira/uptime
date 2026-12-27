import { cn } from "@/lib/utils";

/** One cell of the features grid: words above, a small picture below. */
export function Feature({
    title,
    text,
    className,
    children,
}: {
    title: string;
    text: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div
            className={cn(
                "bg-card flex min-w-0 flex-col justify-between gap-8 p-6 sm:p-8",
                className,
            )}
        >
            <div className="flex flex-col gap-2.5">
                <h3 className="text-2xl leading-tight font-semibold tracking-[-0.03em]">
                    {title}
                </h3>
                <p className="text-muted-foreground max-w-[440px] leading-[1.55] text-pretty">
                    {text}
                </p>
            </div>
            {children}
        </div>
    );
}
