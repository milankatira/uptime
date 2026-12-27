import { DiscordIcon, SlackIcon } from "@/components/brand-icons";
import { Status } from "@/components/status";
import { Button } from "@/components/ui/button";
import { TestButton } from "./test-button";

const APPS = {
    Slack: {
        icon: SlackIcon,
        connectUrl: process.env.NEXT_PUBLIC_SLACK_REDIRECT,
        description:
            "Connect your workspace, then invite the bot to each channel that should get alerts.",
    },
    Discord: {
        icon: DiscordIcon,
        connectUrl: process.env.NEXT_PUBLIC_DISCORD_REDIRECT,
        description: "Pick the server and channel that should get alerts.",
    },
};

/** Slack or Discord, with the ids of its connections. */
export function AppCard({
    type,
    connections,
}: {
    type: keyof typeof APPS;
    connections: string[];
}) {
    const { icon: Icon, connectUrl, description } = APPS[type];
    const connected = connections.length > 0;
    return (
        <li className="bg-card flex flex-col gap-3.5 rounded-2xl border p-6 sm:p-7">
            <div className="flex items-center justify-between">
                <span className="bg-accent flex size-13 items-center justify-center rounded-[14px]">
                    <Icon className="size-6.5" />
                </span>
                {connected ? (
                    <Status tone="good">Connected</Status>
                ) : (
                    <Status tone="none">Not connected</Status>
                )}
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em]">
                {type}
            </h2>
            <p className="text-muted-foreground max-w-[420px] flex-1 text-[15px] leading-relaxed">
                {connected || connectUrl
                    ? description
                    : "This site's owner still has to add the connection link."}
            </p>
            <div className="pt-2">
                {connected ? (
                    <TestButton name={type} ids={connections} />
                ) : connectUrl ? (
                    <Button asChild>
                        <a href={connectUrl} aria-label={`Connect ${type}`}>
                            Connect
                        </a>
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        disabled
                        aria-label={`${type} is not set up`}
                    >
                        Not set up
                    </Button>
                )}
            </div>
        </li>
    );
}
