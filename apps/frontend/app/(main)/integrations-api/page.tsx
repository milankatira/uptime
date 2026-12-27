"use client";
import { Field } from "@/components/form-dialog";
import {
    LoadError,
    LoadingRows,
    Page,
    Panel,
    Section,
} from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoad } from "@/hooks/useLoad";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { Mail, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppCard } from "./app-card";
import type { Connection } from "./connection";
import { TestButton } from "./test-button";

export default function IntegrationsPage() {
    const api = useApi();
    const { data, error, reload } = useLoad("connections", (api) =>
        api.get<Connection[]>("/connections"),
    );
    const [email, setEmail] = useState("");
    const [busy, setBusy] = useState(false);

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

    const emails = data?.filter((connection) => connection.type === "Email");
    return (
        <Page
            title="Integrations"
            description="Where alerts go when something breaks or recovers. Send a test to be sure they arrive."
        >
            {!data || !emails ? (
                error ? (
                    <LoadError message={error} onRetry={reload} />
                ) : (
                    <LoadingRows />
                )
            ) : (
                <>
                    <ul className="grid gap-5 lg:grid-cols-2">
                        {(["Slack", "Discord"] as const).map((app) => (
                            <AppCard
                                key={app}
                                type={app}
                                connections={data
                                    .filter(({ type }) => type === app)
                                    .map(({ id }) => id)}
                            />
                        ))}
                    </ul>

                    <Section
                        title="Email"
                        description={
                            emails.length
                                ? "Alerts go to these addresses."
                                : "Alerts go to your account's address until you add another."
                        }
                    >
                        <Panel as="ul">
                            {emails.length === 0 && (
                                <EmailRow address="Your account's address">
                                    <TestButton name="your account's address" />
                                </EmailRow>
                            )}
                            {emails.map(({ id, email }) => (
                                <EmailRow key={id} address={email}>
                                    <TestButton
                                        name={email ?? "email"}
                                        ids={[id]}
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        disabled={busy}
                                        aria-label={`Remove ${email}`}
                                        onClick={() =>
                                            run(() =>
                                                api.delete("/connections", {
                                                    id,
                                                }),
                                            )
                                        }
                                    >
                                        <X className="size-[18px]" />
                                    </Button>
                                </EmailRow>
                            ))}
                        </Panel>
                        <form
                            className="flex flex-wrap items-end gap-3 pt-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                void run(async () => {
                                    await api.post("/connections", { email });
                                    setEmail("");
                                });
                            }}
                        >
                            <div className="flex-[0_1_340px]">
                                <Field id="email" label="Add an address">
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        required
                                    />
                                </Field>
                            </div>
                            <Button
                                type="submit"
                                disabled={busy}
                                className="h-12"
                            >
                                Add address
                            </Button>
                        </form>
                    </Section>
                </>
            )}
        </Page>
    );
}

function EmailRow({
    address,
    children,
}: {
    address: string | null;
    children: React.ReactNode;
}) {
    return (
        <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 pr-3 pl-4 sm:pl-6">
            <Mail className="text-muted-foreground size-[18px] shrink-0" />
            <span className="min-w-0 flex-[1_1_180px] [overflow-wrap:anywhere]">
                {address}
            </span>
            <div className="flex items-center gap-1">{children}</div>
        </li>
    );
}
