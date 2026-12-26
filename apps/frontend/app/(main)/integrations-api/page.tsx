"use client";
import {
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
} from "@/components/page";
import { Status } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface Connection {
    id: string;
    type: "Email" | "Slack" | "Discord";
    email: string | null;
}

const APPS = [
    {
        type: "Slack",
        connectUrl: process.env.NEXT_PUBLIC_SLACK_REDIRECT,
        description:
            "Connect your workspace, then add the bot to each channel that should get alerts.",
    },
    {
        type: "Discord",
        connectUrl: process.env.NEXT_PUBLIC_DISCORD_REDIRECT,
        description: "Pick the server and channel that should get alerts.",
    },
] as const;

export default function IntegrationsPage() {
    const api = useApi();
    const { data, error, reload } = useLoad("connections", (api) =>
        api.get<Connection[]>("/connections"),
    );
    const [email, setEmail] = useState("");
    const [busy, setBusy] = useState(false);
    /** The app or address a test is being sent to. */
    const [testing, setTesting] = useState<string | null>(null);

    async function run(action: () => Promise<unknown>) {
        setBusy(true);
        try {
            await action();
            await reload();
        } catch (error) {
            toast.error(errorMessage(error));
        }
        setBusy(false);
    }

    /** Tests the given connections, or the account's own address if undefined. */
    async function sendTest(name: string, ids: (string | undefined)[]) {
        setTesting(name);
        try {
            const [{ message }] = await Promise.all(
                ids.map((id) => api.post("/connections/test", { id })),
            );
            toast.success(message);
        } catch (error) {
            toast.error(errorMessage(error));
        }
        setTesting(null);
    }
    const testButton = (name: string, ids: (string | undefined)[]) => (
        <Button
            variant="outline"
            size="sm"
            disabled={testing !== null}
            aria-label={`Send a test to ${name}`}
            onClick={() => sendTest(name, ids)}
        >
            {testing === name ? "Sending…" : "Send test"}
        </Button>
    );

    const emails = data?.filter((connection) => connection.type === "Email");
    return (
        <Page
            title="Integrations"
            description="Where alerts go when something goes down or recovers."
        >
            {!data || !emails ? (
                error ? (
                    <LoadError message={error} onRetry={reload} />
                ) : (
                    <LoadingRows />
                )
            ) : (
                <>
                    <Section title="Apps">
                        <Panel as="ul">
                            {APPS.map((app) => (
                                <li
                                    key={app.type}
                                    className="flex items-center justify-between gap-6 px-5 py-4"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {app.type}
                                        </p>
                                        <p className="text-muted-foreground mt-1 text-sm">
                                            {app.description}
                                        </p>
                                    </div>
                                    {data.some(
                                        ({ type }) => type === app.type,
                                    ) ? (
                                        <div className="flex shrink-0 flex-col items-end gap-x-4 gap-y-2 sm:flex-row sm:items-center">
                                            <Status
                                                tone="good"
                                                className="text-sm"
                                            >
                                                Connected
                                            </Status>
                                            {testButton(
                                                app.type,
                                                data
                                                    .filter(
                                                        ({ type }) =>
                                                            type === app.type,
                                                    )
                                                    .map(({ id }) => id),
                                            )}
                                        </div>
                                    ) : app.connectUrl ? (
                                        <Button variant="outline" asChild>
                                            <a
                                                href={app.connectUrl}
                                                aria-label={`Connect ${app.type}`}
                                            >
                                                Connect
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outline"
                                            disabled
                                            aria-label={`${app.type} is not set up`}
                                        >
                                            Not set up
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </Panel>
                        {APPS.some((app) => !app.connectUrl) && (
                            <p className="text-muted-foreground mt-3 text-sm">
                                “Not set up” means this site&apos;s owner still
                                has to add that app&apos;s connection link.
                            </p>
                        )}
                    </Section>

                    <Section
                        title="Email"
                        description={
                            emails.length
                                ? "Alerts go to these addresses."
                                : "Alerts go to your account's address until you add another."
                        }
                    >
                        <form
                            className="mb-3 flex gap-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                void run(async () => {
                                    await api.post("/connections", { email });
                                    setEmail("");
                                });
                            }}
                        >
                            <Input
                                type="email"
                                aria-label="Email address"
                                placeholder="name@example.com"
                                className="sm:max-w-xs"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                required
                            />
                            <Button type="submit" disabled={busy}>
                                Add
                            </Button>
                        </form>
                        {emails.length === 0 ? (
                            <Panel className="flex items-center justify-between gap-4 py-3 pr-3 pl-5 text-sm">
                                Your account&apos;s address
                                {testButton("your account's address", [
                                    undefined,
                                ])}
                            </Panel>
                        ) : (
                            <Panel as="ul">
                                {emails.map(({ id, email }) => (
                                    <li
                                        key={id}
                                        className="flex items-center justify-between gap-4 py-2 pr-3 pl-5 text-sm"
                                    >
                                        <span className="truncate">
                                            {email}
                                        </span>
                                        <div className="flex shrink-0 items-center gap-1">
                                            {testButton(email ?? "email", [id])}
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                disabled={busy}
                                                aria-label={`Remove ${email}`}
                                                onClick={() =>
                                                    run(() =>
                                                        api.delete(
                                                            "/connections",
                                                            {
                                                                id,
                                                            },
                                                        ),
                                                    )
                                                }
                                            >
                                                <X />
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </Panel>
                        )}
                    </Section>
                </>
            )}
        </Page>
    );
}
