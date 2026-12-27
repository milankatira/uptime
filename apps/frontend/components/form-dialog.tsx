"use client";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/errors";
import { useState } from "react";

export function Field({
    id,
    label,
    hint,
    children,
}: {
    id: string;
    label: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <Label htmlFor={id} className="mb-2">
                {label}
            </Label>
            {children}
            {hint && (
                <p className="text-muted-foreground mt-2 text-sm">{hint}</p>
            )}
        </div>
    );
}

/** A form in a dialog. It stays open and shows why when saving fails. */
export function FormDialog({
    title,
    description,
    action,
    onSubmit,
    onClose,
    children,
}: {
    title: string;
    description?: string;
    action: string;
    onSubmit: (form: FormData) => Promise<unknown>;
    onClose: () => void;
    children: React.ReactNode;
}) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        setError("");
        try {
            await onSubmit(new FormData(event.currentTarget));
            onClose();
        } catch (error) {
            setError(errorMessage(error));
            setBusy(false);
        }
    }

    return (
        <Dialog title={title} description={description} onClose={onClose}>
            <form onSubmit={submit} className="space-y-5">
                {children}
                {error && (
                    <p role="alert" className="text-destructive text-sm">
                        {error}
                    </p>
                )}
                <div className="flex justify-end gap-2.5 pt-1">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={busy}>
                        {busy ? "Saving…" : action}
                    </Button>
                </div>
            </form>
        </Dialog>
    );
}
