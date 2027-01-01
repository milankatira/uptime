"use client";
import { Plus } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/utils";

function Accordion(
    props: React.ComponentProps<typeof AccordionPrimitive.Root>,
) {
    return <AccordionPrimitive.Root data-slot="accordion" {...props} />;
}

function AccordionItem({
    className,
    ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
    return (
        <AccordionPrimitive.Item
            data-slot="accordion-item"
            className={cn("border-t", className)}
            {...props}
        />
    );
}

function AccordionTrigger({
    className,
    children,
    ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
    return (
        <AccordionPrimitive.Header className="flex">
            <AccordionPrimitive.Trigger
                data-slot="accordion-trigger"
                className={cn(
                    "focus-visible:ring-ring/50 flex min-h-18 flex-1 items-center justify-between gap-5 rounded-md text-left text-lg font-medium tracking-tight outline-none focus-visible:ring-[3px] data-[state=open]:[&>svg]:rotate-45",
                    className,
                )}
                {...props}
            >
                {children}
                <Plus className="text-muted-foreground size-[18px] shrink-0 transition-transform duration-200" />
            </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
    );
}

function AccordionContent({
    className,
    children,
    ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
    return (
        <AccordionPrimitive.Content
            data-slot="accordion-content"
            // Closed text stays in the HTML, so search engines can read it. It
            // is hidden from everyone else, screen readers included.
            forceMount
            className="grid transition-[grid-template-rows,visibility] duration-200 ease-out data-[state=closed]:invisible data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]"
            {...props}
        >
            <div className="min-h-0 overflow-hidden">
                <div
                    className={cn(
                        "text-muted-foreground pr-10 pb-7 leading-relaxed",
                        className,
                    )}
                >
                    {children}
                </div>
            </div>
        </AccordionPrimitive.Content>
    );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
