"use client";
import { Field } from "@/components/form-dialog";
import { Page, Panel } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const UNITS = [
    { label: "minutes", seconds: 60 },
    { label: "hours", seconds: 3600 },
    { label: "days", seconds: 86_400 },
];

export default function CreateHeartbeatPage() {
    const api = useApi();
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const seconds = (name: string) =>
            Number(form.get(name)) * Number(form.get(`${name}Unit`));
        setBusy(true);
        setError("");
        try {
            const { id } = await api.post("/heartbeat", {
                name: String(form.get("name")).trim(),
                interval: seconds("interval"),
                gracePeriod: seconds("gracePeriod"),
            });
            router.push(`/heartbeats/${id}`);
        } catch (error) {
            setError(errorMessage(error));
            setBusy(false);
        }
    }

    return (
        <Page
            title="New heartbeat"
            description="You'll get two links to call from your job: one when it works and one when it fails."
            back={{ href: "/heartbeats", label: "Heartbeats" }}
        >
            <Panel className="max-w-xl p-6">
                <form onSubmit={submit} className="space-y-5">
                    <Field id="name" label="Name">
                        <Input
                            id="name"
                            name="name"
                            placeholder="Nightly backup"
                            required
                        />
                    </Field>
                    <Duration
                        name="interval"
                        label="Runs every"
                        amount={1}
                        unit={86_400}
                    />
                    <Duration
                        name="gracePeriod"
                        label="Allowed delay"
                        amount={5}
                        unit={60}
                    />
                    <p className="text-muted-foreground text-sm">
                        The schedule is a note for your team. Uptime alerts you
                        when a job reports a failure, but not yet when it
                        doesn&apos;t report at all.
                    </p>
                    {error && (
                        <p role="alert" className="text-destructive text-sm">
                            {error}
                        </p>
                    )}
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" asChild>
                            <Link href="/heartbeats">Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={busy}>
                            {busy ? "Creating…" : "Create heartbeat"}
                        </Button>
                    </div>
                </form>
            </Panel>
        </Page>
    );
}

function Duration({
    name,
    label,
    amount,
    unit,
}: {
    name: string;
    label: string;
    amount: number;
    unit: number;
}) {
    return (
        <Field id={name} label={label}>
            <div className="flex gap-2">
                <Input
                    id={name}
                    name={name}
                    type="number"
                    min={1}
                    max={365}
                    defaultValue={amount}
                    className="w-24"
                    required
                />
                <Select
                    name={`${name}Unit`}
                    aria-label={`${label}, unit`}
                    defaultValue={unit}
                    className="w-36"
                >
                    {UNITS.map(({ label, seconds }) => (
                        <option key={label} value={seconds}>
                            {label}
                        </option>
                    ))}
                </Select>
            </div>
        </Field>
    );
}
