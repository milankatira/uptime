"use client";
import { Italic } from "@/components/italic";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { toast } from "sonner";

const heading =
    "text-[clamp(40px,6vw,76px)] leading-none font-semibold tracking-[-0.05em]";

/** Slack and Discord send people here with the details of the new connection. */
export default function ConnectPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | undefined>>;
}) {
    const params = use(searchParams);
    const { isLoaded } = useAuth();
    const api = useApi();
    const router = useRouter();
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isLoaded) return;
        async function connect() {
            if (params.slack_access_token) {
                await api.post("/connections/slack", {
                    appId: params.app_id,
                    authedUserId: params.authed_user_id,
                    authedUserToken: params.authed_user_token,
                    slackAccessToken: params.slack_access_token,
                    botUserId: params.bot_user_id,
                    teamId: params.team_id,
                    teamName: params.team_name,
                });
                return "Slack connected";
            }
            if (params.webhook_id) {
                await api.post("/connections/discord", {
                    channelId: params.channel_id,
                    webhookId: params.webhook_id,
                    webhookName: params.webhook_name,
                    webhookUrl: params.webhook_url,
                    guildName: params.guild_name,
                    guildId: params.guild_id,
                });
                return "Discord connected";
            }
            throw new Error("The connection was cancelled or incomplete.");
        }
        connect().then(
            (message) => {
                toast.success(message);
                // Replace, so the tokens in this address leave the history.
                router.replace("/integrations-api");
            },
            (error) => setError(errorMessage(error)),
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoaded]);

    return (
        <main className="mx-auto flex min-h-dvh max-w-[908px] flex-col justify-center gap-6 px-6 py-24">
            <div className="absolute top-8">
                <Logo href="/dashboard" />
            </div>
            {error ? (
                <div role="alert" className="flex flex-col items-start gap-5">
                    <h1 className={heading}>
                        That <Italic>didn&apos;t connect</Italic>
                    </h1>
                    <p className="text-muted-foreground text-lg">{error}</p>
                    <Button asChild className="mt-3">
                        <Link href="/integrations-api">
                            Back to integrations
                        </Link>
                    </Button>
                </div>
            ) : (
                <div role="status" className="flex flex-col gap-5">
                    <h1 className={heading}>
                        Connecting <Italic>your channel</Italic>
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        This takes a few seconds.
                    </p>
                </div>
            )}
        </main>
    );
}
