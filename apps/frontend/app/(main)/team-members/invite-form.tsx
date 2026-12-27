"use client";
import { Field } from "@/components/form-dialog";
import { Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { errorMessage } from "@/lib/errors";
import { useState } from "react";
import { toast } from "sonner";

export function InviteForm({
    onInvite,
}: {
    onInvite: (emailAddress: string, role: string) => Promise<unknown>;
}) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const values = new FormData(form);
        const email = String(values.get("email")).trim();
        setBusy(true);
        setError("");
        try {
            await onInvite(email, String(values.get("role")));
            toast.success(`Invite sent to ${email}`);
            form.reset();
        } catch (error) {
            setError(errorMessage(error));
        }
        setBusy(false);
    }

    return (
        <Panel className="p-6">
            <form
                onSubmit={submit}
                className="grid items-end gap-3.5 md:grid-cols-[3fr_1fr_auto]"
            >
                <Field id="email" label="Invite by email">
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="name@example.com"
                        required
                    />
                </Field>
                <Field id="role" label="Role">
                    <Select id="role" name="role">
                        <option value="org:member">Member</option>
                        <option value="org:admin">Admin</option>
                    </Select>
                </Field>
                <Button type="submit" disabled={busy} className="h-12 px-6">
                    {busy ? "Sending…" : "Send invite"}
                </Button>
                {error && (
                    <p
                        role="alert"
                        className="text-destructive text-sm md:col-span-3"
                    >
                        {error}
                    </p>
                )}
            </form>
        </Panel>
    );
}
