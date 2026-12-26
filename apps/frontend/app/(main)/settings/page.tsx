"use client";
import { LoadError, Page, Panel } from "@/components/page";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

const THEMES = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "system", label: "System" },
] as const;

const noSubscription = () => () => {};

export default function SettingsPage() {
    const api = useApi();
    const { theme, setTheme } = useTheme();
    // The server doesn't know the saved theme, so show it after hydration.
    const hydrated = useSyncExternalStore(
        noSubscription,
        () => true,
        () => false,
    );
    const { data, error, reload } = useLoad("preferences", (api) =>
        api.get<{ emailNotifications: boolean }>("/preferences"),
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
            <Panel className="divide-y">
                <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                    <p className="font-medium">Theme</p>
                    <Segmented
                        label="Theme"
                        options={THEMES}
                        value={
                            hydrated
                                ? (theme as "light" | "dark" | "system")
                                : undefined
                        }
                        onChange={setTheme}
                    />
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                    <div>
                        <p className="font-medium">Email alerts</p>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Slack and Discord alerts aren&apos;t affected.
                        </p>
                    </div>
                    <Switch
                        aria-label="Email alerts"
                        checked={saving ?? data?.emailNotifications ?? false}
                        disabled={!data || saving !== null}
                        onCheckedChange={setEmailAlerts}
                    />
                </div>
            </Panel>
            {error && !data && (
                <div className="mt-4">
                    <LoadError message={error} onRetry={reload} />
                </div>
            )}
        </Page>
    );
}
