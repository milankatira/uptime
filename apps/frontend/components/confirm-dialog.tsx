"use client";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { errorMessage } from "@/lib/errors";
import { useState } from "react";
import { toast } from "sonner";

/** Asks before something that can't be undone, and closes when it is done. */
export function ConfirmDialog({
    title,
    description,
    action,
    onConfirm,
    onClose,
}: {
    title: string;
    description: string;
    action: string;
    onConfirm: () => Promise<unknown>;
    onClose: () => void;
}) {
    const [busy, setBusy] = useState(false);

    async function confirm() {
        setBusy(true);
        try {
            await onConfirm();
            onClose();
        } catch (error) {
            toast.error(errorMessage(error));
            setBusy(false);
        }
    }

    return (
        <Dialog title={title} description={description} onClose={onClose}>
            <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button
                    variant="destructive"
                    onClick={confirm}
                    disabled={busy}
                >
                    {action}
                </Button>
            </div>
        </Dialog>
    );
}
