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
                className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/30 h-12 w-full appearance-none rounded-lg border pr-10 pl-4 text-base outline-none focus-visible:ring-[3px] disabled:opacity-50 md:text-[15px]"
                {...props}
            />
            <ChevronDown className="text-muted-foreground pointer-events-none absolute top-4 right-3.5 size-4" />
        </div>
    );
}
