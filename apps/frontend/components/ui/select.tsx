import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

/** The browser's own select, so phones show their native picker. */
export function Select({
    className,
    ...props
}: React.ComponentProps<"select">) {
    return (
        <div className={cn("relative", className)}>
            <select
                className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring/40 h-10 w-full appearance-none rounded-md border pr-9 pl-3 text-base outline-none focus-visible:ring-[3px] disabled:opacity-50 md:text-sm"
                {...props}
            />
            <ChevronDown className="text-muted-foreground pointer-events-none absolute top-3 right-3 size-4" />
        </div>
    );
}
