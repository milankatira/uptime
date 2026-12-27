"use client";
import { Dialog as DialogPrimitive } from "radix-ui";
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
                <DialogPrimitive.Overlay className="animate-in fade-in-0 fixed inset-0 z-50 bg-black/60 duration-200" />
                <DialogPrimitive.Content
                    {...(!description && { "aria-describedby": undefined })}
                    className="bg-popover text-popover-foreground border-input animate-in fade-in-0 zoom-in-95 fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh-2rem)] max-w-[500px] -translate-y-1/2 overflow-y-auto rounded-3xl border p-6 shadow-2xl duration-200 ease-out sm:p-[30px]"
                >
                    <DialogPrimitive.Title className="pr-10 text-[28px] leading-tight font-semibold tracking-[-0.035em]">
                        {title}
                    </DialogPrimitive.Title>
                    {description && (
                        <DialogPrimitive.Description className="text-muted-foreground mt-2 text-[15px] leading-relaxed">
                            {description}
                        </DialogPrimitive.Description>
                    )}
                    <div className="mt-6">{children}</div>
                    <DialogPrimitive.Close className="text-muted-foreground hover:bg-accent hover:text-foreground absolute top-4 right-4 flex size-11 items-center justify-center rounded-full transition-colors sm:top-5 sm:right-5">
                        <X className="size-5" />
                        <span className="sr-only">Close</span>
                    </DialogPrimitive.Close>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
