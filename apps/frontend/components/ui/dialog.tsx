"use client";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

/** A modal window with a title, closed by Escape, the backdrop or the X. */
export function Dialog({
    title,
    description,
    onClose,
    children,
}: {
    title: string;
    description?: React.ReactNode;
    onClose: () => void;
    children: React.ReactNode;
}) {
    return (
        <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="animate-in fade-in-0 fixed inset-0 z-50 bg-black/40 duration-150" />
                <DialogPrimitive.Content
                    {...(!description && { "aria-describedby": undefined })}
                    className="bg-popover text-popover-foreground animate-in fade-in-0 fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border p-6 shadow-lg duration-150"
                >
                    <DialogPrimitive.Title className="pr-8 text-xl font-medium">
                        {title}
                    </DialogPrimitive.Title>
                    {description && (
                        <DialogPrimitive.Description className="text-muted-foreground mt-2 text-sm leading-relaxed">
                            {description}
                        </DialogPrimitive.Description>
                    )}
                    <div className="mt-6">{children}</div>
                    <DialogPrimitive.Close className="text-muted-foreground hover:bg-accent hover:text-foreground absolute top-4 right-4 rounded-md p-2 transition-colors">
                        <X className="size-4" />
                        <span className="sr-only">Close</span>
                    </DialogPrimitive.Close>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
