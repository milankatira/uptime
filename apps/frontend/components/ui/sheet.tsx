"use client";
import { Dialog as SheetPrimitive } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/utils";

function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Root>) {
    return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger(
    props: React.ComponentProps<typeof SheetPrimitive.Trigger>,
) {
    return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose(props: React.ComponentProps<typeof SheetPrimitive.Close>) {
    return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

/** Covers the whole screen, for menus on phones. `title` is read aloud only. */
function SheetContent({
    title,
    className,
    children,
    ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & { title: string }) {
    return (
        <SheetPrimitive.Portal>
            <SheetPrimitive.Content
                data-slot="sheet-content"
                aria-describedby={undefined}
                className={cn(
                    "bg-background data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2 fixed inset-0 z-50 flex flex-col overflow-y-auto duration-200",
                    className,
                )}
                {...props}
            >
                <SheetPrimitive.Title className="sr-only">
                    {title}
                </SheetPrimitive.Title>
                {children}
            </SheetPrimitive.Content>
        </SheetPrimitive.Portal>
    );
}

export { Sheet, SheetClose, SheetContent, SheetTrigger };
