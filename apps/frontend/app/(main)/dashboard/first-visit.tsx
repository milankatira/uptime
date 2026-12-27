"use client";
import { Field } from "@/components/form-dialog";
import { Glass, Glow } from "@/components/glass";
import { Panel } from "@/components/page";
import { HistoryBars } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    addressField,
    IntervalSelect,
    readWebsite,
} from "@/components/website-fields";
import { errorMessage } from "@/lib/errors";
import { HeartPulse, Plug, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const NEXT_STEPS = [
    {
        icon: Plug,
        title: "Connect a channel",
        text: "Slack, Discord or email, so alerts reach you.",
        href: "/integrations-api",
    },
    {
        icon: HeartPulse,
        title: "Watch a scheduled job",
        text: "Get two links to call from a backup or cron job.",
        href: "/heartbeats/create",
    },
    {
        icon: Users,
        title: "Invite your team",
        text: "Add people to your organization and choose their roles.",
        href: "/team-members",
    },
];

/** The dashboard before there is a website: one form, and what to do next. */
export function FirstVisit({
    onSave,
}: {
    onSave: (website: { url: string; interval: number }) => Promise<unknown>;
}) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        setError("");
        try {
            await onSave(readWebsite(new FormData(event.currentTarget)));
        } catch (error) {
            setError(errorMessage(error));
            setBusy(false);
        }
    }

    return (
        <>
            <Glow />
            <Glass>
                <Panel className="flex flex-col gap-8 p-6 sm:p-12">
                    <HistoryBars
                        bars={[]}
                        length={40}
                        label=""
                        className="h-22 gap-1 sm:gap-[5px]"
                    />
                    <form
                        onSubmit={submit}
                        className="grid items-end gap-3.5 md:grid-cols-[3fr_1fr_auto]"
                    >
                        <Field id="url" label="Website address">
                            <Input {...addressField} />
                        </Field>
                        <Field id="interval" label="Check every">
                            <IntervalSelect />
                        </Field>
                        <Button
                            type="submit"
                            disabled={busy}
                            className="h-12 px-6"
                        >
                            {busy ? "Adding…" : "Start monitoring"}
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
            </Glass>
            <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
                {NEXT_STEPS.map(({ icon: Icon, title, text, href }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            className="hover:bg-card flex h-full flex-col gap-2.5 rounded-xl border p-6 transition-colors focus-visible:rounded-xl"
                        >
                            <Icon className="text-success size-[22px]" />
                            <span className="mt-3 text-lg font-semibold tracking-tight">
                                {title}
                            </span>
                            <span className="text-muted-foreground text-[15px] leading-normal">
                                {text}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}
