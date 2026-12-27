"use client";
import { Switch as SwitchPrimitive } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/utils";

function Switch({
    className,
    ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
    return (
        <SwitchPrimitive.Root
            data-slot="switch"
            className={cn(
                // The pseudo-element makes the target 44px tall.
                "data-[state=checked]:bg-success data-[state=unchecked]:bg-no-data focus-visible:ring-ring/50 relative inline-flex h-[34px] w-[60px] shrink-0 items-center rounded-full p-1 transition-colors outline-none before:absolute before:-inset-y-1.5 before:inset-x-0 focus-visible:ring-[3px] disabled:opacity-50",
                className,
            )}
            {...props}
        >
            <SwitchPrimitive.Thumb
                data-slot="switch-thumb"
                className="block size-[26px] rounded-full bg-white shadow-sm transition-transform duration-200 ease-out data-[state=checked]:translate-x-[26px]"
            />
        </SwitchPrimitive.Root>
    );
}

export { Switch };
