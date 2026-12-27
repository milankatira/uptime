import { Search } from "lucide-react";
import * as React from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** `label` is both the hint inside the field and its accessible name. */
export function SearchInput({
    label,
    className,
    ...props
}: { label: string } & Omit<React.ComponentProps<typeof Input>, "type">) {
    return (
        <div className={cn("relative w-full sm:w-70", className)}>
            <Search className="text-faint pointer-events-none absolute top-3.5 left-3.5 size-4" />
            <Input
                type="search"
                aria-label={label}
                placeholder={label}
                className="bg-card h-11 rounded-full pl-10"
                {...props}
            />
        </div>
    );
}
