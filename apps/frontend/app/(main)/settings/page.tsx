"use client";
import { LoadError, Page, Panel, Section } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { Connection } from "../integrations-api/connection";
import { ThemePicker } from "./theme-picker";

/** Such as "Slack, Discord and 2 email addresses". */
function channels(connections: Connection[]) {
    const has = (type: string) =>
        connections.some((connection) => connection.type === type);
    const emails = connections.filter(({ type }) => type === "Email").length;
    return new Intl.ListFormat("en-GB")
        .format([
            ...["Slack", "Discord"].filter(has),
            emails === 0
                ? "your account's email address"
                : emails === 1
                  ? "one email address"
                  : `${emails} email addresses`,
        ])
        .replace(/^./, (letter) => letter.toUpperCase());
}

export default function SettingsPage() {
    const api = useApi();
    const { data, error, reload } = useLoad("preferences", (api) =>
        api.get<{ emailNotifications: boolean }>("/preferences"),
    );
    const { data: connections } = useLoad("connections", (api) =>
        api.get<Connection[]>("/connections"),
    );
    const [saving, setSaving] = useState<boolean | null>(null);

    async function setEmailAlerts(emailNotifications: boolean) {
        setSaving(emailNotifications);
        try {
            await api.put("/preferences", { emailNotifications });
            await reload();
        } catch (error) {
            toast.error(errorMessage(error));
        }
        setSaving(null);
    }

    return (
        <Page title="Settings">
            <Section title="Appearance">
                <ThemePicker />
            </Section>
            <Section title="Alerts">
                <Panel className="divide-y">
                    <div className="flex items-center justify-between gap-4 px-4 py-5 sm:px-6">
                        <div>
                            <p className="font-medium">Email alerts</p>
                            <p className="text-muted-foreground mt-1.5 text-sm">
                                Slack and Discord alerts aren&apos;t affected.
                            </p>
                        </div>
                        <Switch
                            aria-label="Email alerts"
                            checked={
                                saving ?? data?.emailNotifications ?? false
                            }
                            disabled={!data || saving !== null}
                            onCheckedChange={setEmailAlerts}
                        />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
                        <div>
                            <p className="font-medium">Channels</p>
                            <p className="text-muted-foreground mt-1.5 min-h-5 text-sm">
                                {connections && `${channels(connections)}.`}
                            </p>
                        </div>
                        <Button variant="outline" asChild>
                            <Link href="/integrations-api">
                                Open integrations
                            </Link>
                        </Button>
                    </div>
                </Panel>
                {error && !data && (
                    <LoadError message={error} onRetry={reload} />
                )}
            </Section>
        </Page>
    );
}
